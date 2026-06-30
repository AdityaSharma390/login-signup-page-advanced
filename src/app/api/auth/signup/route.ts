import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/lib/db';
import { hashPassword } from '@/utils/password';
import { signupSchema } from '@/validations/auth';
import { sendEmail, getVerificationEmailHtml } from '@/lib/mailer';
import { isRateLimited } from '@/lib/rate-limit';
import { getClientIp } from '@/utils/ip';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    
    // Rate limit signups: max 5 per 15 minutes per IP
    const rateLimit = isRateLimited(`signup:${ip}`, { limit: 5, windowMs: 15 * 60 * 1000 });
    if (rateLimit.limited) {
      return NextResponse.json(
        { error: `Too many registration attempts. Please try again in ${rateLimit.reset} seconds.` },
        { status: 429, headers: { 'Retry-After': String(rateLimit.reset) } }
      );
    }

    const body = await request.json();
    const result = signupSchema.safeParse(body);

    if (!result.success) {
      const issues = result.error.format();
      return NextResponse.json(
        { error: 'Validation failed', details: issues },
        { status: 400 }
      );
    }

    const { fullName, email, password } = result.data;

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email address already exists.' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);
    
    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Generate initials for avatar
    const initials = fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=6366f1&color=fff&bold=true`;

    // Create user
    const user = await db.user.create({
      data: {
        fullName,
        email,
        passwordHash: hashedPassword,
        avatar,
        verificationToken,
        verificationTokenExpiry,
        isVerified: false,
      },
    });

    // Send verification email (mocked)
    const emailHtml = getVerificationEmailHtml(fullName, verificationToken);
    await sendEmail({
      to: email,
      subject: 'Verify your email address',
      html: emailHtml,
    });

    return NextResponse.json(
      { 
        message: 'Registration successful! Please check your email to verify your account.',
        userId: user.id
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Signup Error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during registration. Please try again.' },
      { status: 500 }
    );
  }
}
