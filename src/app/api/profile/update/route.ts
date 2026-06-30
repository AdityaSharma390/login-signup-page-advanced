import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken, signToken } from '@/lib/jwt';
import { hashPassword, comparePassword } from '@/utils/password';
import { profileUpdateSchema } from '@/validations/auth';

export async function POST(request: NextRequest) {
  try {
    const tokenCookie = request.cookies.get('auth_token');
    const token = tokenCookie?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const result = profileUpdateSchema.safeParse(body);

    if (!result.success) {
      const issues = result.error.format();
      return NextResponse.json(
        { error: 'Validation failed', details: issues },
        { status: 400 }
      );
    }

    const { fullName, email, avatar, currentPassword, newPassword } = result.data;

    // Fetch user
    const user = await db.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const updateData: any = {};

    // 1. Update Profile Details
    if (fullName) {
      updateData.fullName = fullName;
    }

    if (email && email !== user.email) {
      // Check if new email is already taken
      const existingUser = await db.user.findUnique({
        where: { email },
      });
      if (existingUser) {
        return NextResponse.json(
          { error: 'An account with this email address already exists.' },
          { status: 400 }
        );
      }
      updateData.email = email;
      // When email changes, we reset verification status
      updateData.isVerified = false;
    }

    if (avatar) {
      updateData.avatar = avatar;
    } else if (fullName && fullName !== user.fullName) {
      // Re-generate initials avatar if name changed and no custom avatar provided
      updateData.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=6366f1&color=fff&bold=true`;
    }

    // 2. Change Password if requested
    if (currentPassword && newPassword) {
      // Check if OAuth user is trying to change password without having one set
      if (user.passwordHash.startsWith('OAUTH_')) {
        // Create password for them directly since they logged in via OAuth
        updateData.passwordHash = await hashPassword(newPassword);
      } else {
        const isCurrentValid = await comparePassword(currentPassword, user.passwordHash);
        if (!isCurrentValid) {
          return NextResponse.json(
            { error: 'Current password is incorrect.' },
            { status: 400 }
          );
        }
        updateData.passwordHash = await hashPassword(newPassword);
      }
    }

    // Update user in DB
    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: updateData,
    });

    // Re-issue JWT cookie because fullName or email or isVerified might have changed
    const newTokenPayload = {
      userId: updatedUser.id,
      email: updatedUser.email,
      fullName: updatedUser.fullName,
      isVerified: updatedUser.isVerified,
    };
    
    // Sign new token
    const newToken = signToken(newTokenPayload, false);

    const response = NextResponse.json({
      message: 'Profile updated successfully!',
      user: {
        id: updatedUser.id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        isVerified: updatedUser.isVerified,
      },
    });

    // Re-set cookie
    response.cookies.set('auth_token', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 24 * 60 * 60, // 1 day
    });

    return response;
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
