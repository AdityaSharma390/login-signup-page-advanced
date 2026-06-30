import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { comparePassword } from '@/utils/password';
import { loginSchema } from '@/validations/auth';
import { signToken } from '@/lib/jwt';
import { isRateLimited } from '@/lib/rate-limit';
import { getClientIp } from '@/utils/ip';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const userAgent = request.headers.get('user-agent') || 'Unknown';
    
    // Rate limit login route: max 10 requests per 1 minute per IP
    const rateLimit = isRateLimited(`login:${ip}`, { limit: 10, windowMs: 60 * 1000 });
    if (rateLimit.limited) {
      return NextResponse.json(
        { error: `Too many login attempts. Please try again in ${rateLimit.reset} seconds.` },
        { status: 429, headers: { 'Retry-After': String(rateLimit.reset) } }
      );
    }

    const body = await request.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid inputs provided.' },
        { status: 400 }
      );
    }

    const { email, password, rememberMe } = result.data;

    // Find user
    const user = await db.user.findUnique({
      where: { email },
    });

    // Handle user not found (generic error to prevent account enumeration)
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 400 }
      );
    }

    // Check account lockout
    const now = new Date();
    if (user.lockoutUntil && user.lockoutUntil > now) {
      const remainingSeconds = Math.ceil((user.lockoutUntil.getTime() - now.getTime()) / 1000);
      const remainingMinutes = Math.ceil(remainingSeconds / 60);
      return NextResponse.json(
        { error: `Account locked due to multiple failed login attempts. Try again in ${remainingMinutes} minutes.` },
        { status: 423 }
      );
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.passwordHash);

    if (!isPasswordValid) {
      // Increment login attempts
      const updatedAttempts = user.loginAttempts + 1;
      const shouldLock = updatedAttempts >= 5;
      const lockoutUntil = shouldLock ? new Date(Date.now() + 15 * 60 * 1000) : null; // 15 mins lockout

      await db.user.update({
        where: { id: user.id },
        data: {
          loginAttempts: shouldLock ? 0 : updatedAttempts, // Reset count on lockout lock
          lockoutUntil,
        },
      });

      // Record failed attempt in history
      await db.loginHistory.create({
        data: {
          userId: user.id,
          ipAddress: ip,
          userAgent,
          status: 'FAILED',
        },
      });

      if (shouldLock) {
        return NextResponse.json(
          { error: 'Account locked due to multiple failed login attempts. Please try again in 15 minutes.' },
          { status: 423 }
        );
      }

      const attemptsRemaining = 5 - updatedAttempts;
      return NextResponse.json(
        { error: `Invalid email or password. ${attemptsRemaining} attempts remaining before account lock.` },
        { status: 400 }
      );
    }

    // Login successful
    // Reset lockout and attempts
    await db.user.update({
      where: { id: user.id },
      data: {
        loginAttempts: 0,
        lockoutUntil: null,
      },
    });

    // Record login history
    await db.loginHistory.create({
      data: {
        userId: user.id,
        ipAddress: ip,
        userAgent,
        status: 'SUCCESS',
      },
    });

    // Generate JWT
    const tokenPayload = {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      isVerified: user.isVerified,
    };
    const token = signToken(tokenPayload, rememberMe);

    // Create response
    const response = NextResponse.json({
      success: true,
      message: 'Login successful!',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
    });

    // Set cookie
    // Max age: 7 days if rememberMe, otherwise 1 day (in seconds)
    const maxAge = rememberMe ? 7 * 24 * 60 * 60 : 24 * 60 * 60;
    
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: maxAge,
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}
