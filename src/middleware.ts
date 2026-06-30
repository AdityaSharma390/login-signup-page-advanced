import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Pure JS decoding of JWT payload (safe for Edge runtime)
function getJWTPayload(token: string) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    // Base64Url to Base64
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    
    // Decode base64
    const jsonPayload = atob(base64);
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Retrieve token from cookie
  const authTokenCookie = request.cookies.get('auth_token');
  const token = authTokenCookie?.value;
  
  let isAuthenticated = false;
  
  if (token) {
    const payload = getJWTPayload(token);
    if (payload && payload.exp) {
      const now = Math.floor(Date.now() / 1000);
      // Check if token has expired
      if (payload.exp > now) {
        isAuthenticated = true;
      }
    }
  }

  // Paths that require authentication
  const isProtectedRoute = pathname.startsWith('/dashboard') || pathname.startsWith('/profile');
  
  // Paths that should NOT be accessible if already logged in (redirect to dashboard)
  const isAuthRoute = 
    pathname.startsWith('/login') || 
    pathname.startsWith('/signup') || 
    pathname.startsWith('/forgot-password') || 
    pathname.startsWith('/reset-password');

  if (isProtectedRoute && !isAuthenticated) {
    // Save the original URL to redirect back after successful login
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
  ],
};
