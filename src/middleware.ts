import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { getJwtSecret } from '@/lib/auth-config';

const JWT_SECRET = getJwtSecret();

const publicPaths = ['/login', '/signup'];
const authPaths = ['/login', '/signup'];

const rolePaths: Record<string, string[]> = {
  admin: ['/admin'],
  professor: ['/professor'],
  student: ['/student'],
};

async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  
  if (request.method === 'OPTIONS') {
    return NextResponse.next();
  }

  const token = request.cookies.get('auth-token')?.value;

  
  if (publicPaths.some((path) => pathname.startsWith(path))) {
    
    if (token && authPaths.some((path) => pathname.startsWith(path))) {
      const payload = await verifyToken(token);
      if (payload) {
        const roleRedirects: Record<string, string> = {
          admin: '/admin',
          professor: '/professor',
          student: '/student',
        };
        const redirectUrl = roleRedirects[payload.role as string] || '/student';
        return NextResponse.redirect(new URL(redirectUrl, request.url));
      }
    }
    return NextResponse.next();
  }

  
  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  
  const payload = await verifyToken(token);
  if (!payload) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete('auth-token');
    response.cookies.delete('refresh-token');
    return response;
  }

  
  const userRole = payload.role as string;

  
  for (const [role, paths] of Object.entries(rolePaths)) {
    if (paths.some((path) => pathname.startsWith(path)) && role !== userRole) {
      
      const roleRedirects: Record<string, string> = {
        admin: '/admin',
        professor: '/professor',
        student: '/student',
      };
      const redirectUrl = roleRedirects[userRole] || '/student';
      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }
  }

  
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id', payload.sub as string);
  requestHeaders.set('x-user-email', payload.email as string);
  requestHeaders.set('x-user-name', payload.name as string);
  requestHeaders.set('x-user-role', userRole);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/professor/:path*',
    '/student/:path*',
    '/login',
    '/signup',
  ],
};