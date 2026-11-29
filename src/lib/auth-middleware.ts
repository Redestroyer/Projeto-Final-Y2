import { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { getJwtSecret } from '@/lib/auth-config';

export interface AuthPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin' | 'professor' | 'student';
}

export async function verifyAuth(request: NextRequest, allowedRoles?: ('admin' | 'professor' | 'student')[]): Promise<AuthPayload | null> {
  const token = request.cookies.get('auth-token')?.value;

  if (!token) {
    return null;
  }

  try {
    const JWT_SECRET = getJwtSecret();
    const { payload } = await jwtVerify(token, JWT_SECRET);

    const userRole = payload.role as 'admin' | 'professor' | 'student';

    if (allowedRoles && !allowedRoles.includes(userRole)) {
      return null;
    }

    return {
      sub: payload.sub as string,
      email: payload.email as string,
      name: payload.name as string,
      role: userRole,
    };
  } catch {
    return null;
  }
}

export async function getAuthUser(request: NextRequest): Promise<AuthPayload | null> {
  return verifyAuth(request);
}