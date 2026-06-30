import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword } from '@/utils/password';
import { resetPasswordSchema } from '@/validations/auth';
import { isRateLimited } from '@/lib/rate-limit';
import { getClientIp } from '@/utils/ip';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    
    // Rate limit reset password: max 5 per 15 minutes per IP
    const rateLimit = isRateLimited(`reset:${ip}`, { limit: 5, windowMs: 15 * 60 * 1000 });
    if (rateLimit.limited) {
      return NextResponse.json(
        { error: `Too many attempts. Please try again in ${rateLimit.reset} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { token, password, confirmPassword } = body;

    if (!token) {
      return NextResponse.json({ error: 'Reset token is required.' }, { status: 400 });
    }

    const result = resetPasswordSchema.safeParse({ password, confirmPassword });

    if (!result.success) {
      const issues = result.error.format();
      return NextResponse.json(
        { error: 'Validation failed', details: issues },
        { status: 400 }
      );
    }

    // Find user with this reset token
    const user = await db.user.findFirst({
      where: {
        resetToken: token,
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired reset token.' }, { status: 400 });
    }

    // Check if token has expired
    if (user.resetTokenExpiry && user.resetTokenExpiry < new Date()) {
      return NextResponse.json({ error: 'Reset token has expired.' }, { status: 400 });
    }

    // Hash new password
    const hashedPassword = await hashPassword(password);

    // Update user: set new password, clear token, reset loginAttempts and lockout
    await db.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
        loginAttempts: 0,
        lockoutUntil: null,
      },
    });

    return NextResponse.json({
      message: 'Your password has been successfully reset. You can now log in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
