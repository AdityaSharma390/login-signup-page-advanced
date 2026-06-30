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
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;

    if (clientId && clientSecret && !mock && !code) {
      // Redirect to GitHub's OAuth consent screen
      const redirectUri = `${origin}/api/auth/oauth/github`;
      const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(
        redirectUri
      )}&scope=user:email`;
      
      return NextResponse.redirect(githubAuthUrl);
    }

    // Callback from GitHub OAuth
    if (code && clientId && clientSecret) {
      // Exchange authorization code for access token
      const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
        }),
      });

      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || tokenData.error) {
        throw new Error(tokenData.error_description || 'Failed to exchange auth code');
      }

      const { access_token } = tokenData;

      // Fetch user profile from GitHub API
      const userResponse = await fetch('https://api.github.com/user', {
        headers: { 
          Authorization: `token ${access_token}`,
          'User-Agent': 'NextJS-Auth-System'
        },
      });

      const githubUser = await userResponse.json();
      if (!userResponse.ok) {
        throw new Error('Failed to fetch GitHub user info');
      }

      // GitHub profiles might not have public emails. We fetch emails separately.
      let email = githubUser.email;
      if (!email) {
        const emailsResponse = await fetch('https://api.github.com/user/emails', {
          headers: { 
            Authorization: `token ${access_token}`,
            'User-Agent': 'NextJS-Auth-System'
          },
        });
        
        if (emailsResponse.ok) {
          const emails = await emailsResponse.json();
          const primaryEmailRecord = emails.find((e: any) => e.primary && e.verified) || emails[0];
          email = primaryEmailRecord?.email;
        }
      }

      if (!email) {
        throw new Error('GitHub account does not have a verified email address.');
      }

      const name = githubUser.name || githubUser.login || 'GitHub User';
      const picture = githubUser.avatar_url;

      // Find or create user
      let user = await db.user.findUnique({
        where: { email },
      });

      if (!user) {
        user = await db.user.create({
          data: {
            fullName: name,
            email,
            passwordHash: 'OAUTH_PROVIDER_GITHUB',
            avatar: picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff`,
            isVerified: true,
          },
        });
      }

      // Record login
      await db.loginHistory.create({
        data: {
          userId: user.id,
          ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1',
          userAgent: request.headers.get('user-agent') || 'Unknown',
          status: 'SUCCESS',
        },
      });

      // Sign JWT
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

    // Mock Mode Fallback
    if (mock === 'true' || (!clientId && !code)) {
      await new Promise((resolve) => setTimeout(resolve, 600));

      const mockEmail = 'github.auth@example.com';
      const mockName = 'GitHub Authenticated';
      const mockAvatar = 'https://ui-avatars.com/api/?name=GitHub+Authenticated&background=181717&color=fff&bold=true';

      let user = await db.user.findUnique({
        where: { email: mockEmail },
      });

      if (!user) {
        user = await db.user.create({
          data: {
            fullName: mockName,
            email: mockEmail,
            passwordHash: 'OAUTH_MOCK_GITHUB',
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
    console.error('GitHub OAuth Error:', error);
    const origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }
}
