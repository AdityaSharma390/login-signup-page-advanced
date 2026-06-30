import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { forgotPasswordSchema } from '@/validations/auth';
import { sendEmail, getResetPasswordEmailHtml } from '@/lib/mailer';
import { isRateLimited } from '@/lib/rate-limit';
import { getClientIp } from '@/utils/ip';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    
    // Rate limit forgot password: max 3 per 15 minutes per IP
    const rateLimit = isRateLimited(`forgot:${ip}`, { limit: 3, windowMs: 15 * 60 * 1000 });
    if (rateLimit.limited) {
      return NextResponse.json(
        { error: `Too many password reset requests. Please try again in ${rateLimit.reset} seconds.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const result = forgotPasswordSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const { email } = result.data;

    // Find user
    const user = await db.user.findUnique({
      where: { email },
    });

    // If user doesn't exist, return success to prevent email verification probing
    if (!user) {
      return NextResponse.json({
        message: 'If an account exists with that email address, a password reset link has been sent.',
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Store in DB
    await db.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    // Send email (mocked)
    const emailHtml = getResetPasswordEmailHtml(user.fullName, resetToken);
    await sendEmail({
      to: email,
      subject: 'Reset your password',
      html: emailHtml,
    });

    return NextResponse.json({
      message: 'If an account exists with that email address, a password reset link has been sent.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
