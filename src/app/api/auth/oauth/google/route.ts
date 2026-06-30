import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { signToken } from '@/lib/jwt';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const mock = searchParams.get('mock');
    const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // If client ID and secret are configured, do real OAuth flow
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (clientId && clientSecret && !mock && !code) {
      // Redirect to Google's OAuth consent screen
      const redirectUri = `${origin}/api/auth/oauth/google`;
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(
        redirectUri
      )}&response_type=code&scope=email%20profile`;
      
      return NextResponse.redirect(googleAuthUrl);
    }

    // Callback from Google OAuth
    if (code && clientId && clientSecret) {
      const redirectUri = `${origin}/api/auth/oauth/google`;
      
      // Exchange authorization code for access token
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });

      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok) {
        throw new Error(tokenData.error_description || 'Failed to exchange auth code');
      }

      const { access_token } = tokenData;

      // Fetch user profile from Google API
      const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      const googleUser = await userResponse.json();
      if (!userResponse.ok) {
        throw new Error('Failed to fetch Google user info');
      }

      const { email, name, picture } = googleUser;

      // Find or create user
      let user = await db.user.findUnique({
        where: { email },
      });

      if (!user) {
        user = await db.user.create({
          data: {
            fullName: name || 'Google User',
            email,
            passwordHash: 'OAUTH_PROVIDER_GOOGLE',
            avatar: picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Google User')}&background=6366f1&color=fff`,
            isVerified: true,
          },
        });
      }

      // Record successful login history
      await db.loginHistory.create({
        data: {
          userId: user.id,
          ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1',
          userAgent: request.headers.get('user-agent') || 'Unknown',
          status: 'SUCCESS',
        },
      });

      // Sign JWT token
      const token = signToken({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        isVerified: user.isVerified,
      }, false);

      const response = NextResponse.redirect(`${origin}/dashboard?oauth=success`);
      response.cookies.set('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 24 * 60 * 60, // 1 day
      });

      return response;
    }

    // Mock mode fallback if credentials are not configured, or if mock=true
    if (mock === 'true' || (!clientId && !code)) {
      // Small simulated delay for realistic feel
      await new Promise((resolve) => setTimeout(resolve, 600));

      const mockEmail = 'google.auth@example.com';
      const mockName = 'Google Authenticated';
      const mockAvatar = 'https://ui-avatars.com/api/?name=Google+Authenticated&background=4285F4&color=fff&bold=true';

      let user = await db.user.findUnique({
        where: { email: mockEmail },
      });

      if (!user) {
        user = await db.user.create({
          data: {
            fullName: mockName,
            email: mockEmail,
            passwordHash: 'OAUTH_MOCK_GOOGLE',
            avatar: mockAvatar,
            isVerified: true,
          },
        });
      }

      // Record login
      await db.loginHistory.create({
        data: {
          userId: user.id,
          ipAddress: '127.0.0.1',
          userAgent: request.headers.get('user-agent') || 'Unknown',
          status: 'SUCCESS',
        },
      });

      const token = signToken({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        isVerified: user.isVerified,
      }, false);

      const response = NextResponse.redirect(`${origin}/dashboard?oauth=success`);
      response.cookies.set('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 24 * 60 * 60,
      });

      return response;
    }

    return NextResponse.redirect(`${origin}/login?error=oauth_configuration_error`);
  } catch (error) {
    console.error('Google OAuth Error:', error);
    const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }
}
