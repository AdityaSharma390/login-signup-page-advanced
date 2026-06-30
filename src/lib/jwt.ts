import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-development-only-change-in-production';

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  console.warn('⚠️ WARNING: JWT_SECRET environment variable is not defined. Using insecure fallback secret!');
}

export interface JWTPayload {
  userId: string;
  email: string;
  fullName: string;
  isVerified: boolean;
}

export function signToken(payload: JWTPayload, rememberMe: boolean = false): string {
  // 7 days if rememberMe is true, otherwise 1 day
  const expiresIn = rememberMe ? '7d' : '1d';
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (error) {
    return null;
  }
}
