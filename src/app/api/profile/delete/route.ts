import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken } from '@/lib/jwt';

export async function DELETE(request: NextRequest) {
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

    // Delete user (Prisma cascade relation will handle login history deletion)
    await db.user.delete({
      where: { id: payload.userId },
    });

    const response = NextResponse.json({
      success: true,
      message: 'Account deleted successfully.',
    });

    // Clear JWT cookie
    response.cookies.set('auth_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(0),
    });

    return response;
  } catch (error) {
    console.error('Account deletion error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred while deleting your account.' },
      { status: 500 }
    );
  }
}
