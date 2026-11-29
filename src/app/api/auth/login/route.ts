import { NextRequest, NextResponse } from 'next/server';
import { SignJWT } from 'jose';
import type { JWTPayload } from '@/types/user';
import { getJwtSecret, getJwtExpiry } from '@/lib/auth-config';
import { findUserByCredentials } from '@/lib/auth-db';

const JWT_SECRET = getJwtSecret();
const { access: JWT_EXPIRY, refresh: REFRESH_EXPIRY } = getJwtExpiry();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: { code: 'INVALID_CREDENTIALS', message: 'Email e senha são obrigatórios' } },
        { status: 400 }
      );
    }

    const user = await findUserByCredentials(email, password);
    if (!user) {
      return NextResponse.json(
        { error: { code: 'INVALID_CREDENTIALS', message: 'Email ou senha inválidos' } },
        { status: 401 }
      );
    }

    
    const accessToken = await new SignJWT({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(JWT_EXPIRY)
      .sign(JWT_SECRET);

    
    const refreshToken = await new SignJWT({
      sub: user.id,
      type: 'refresh',
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(REFRESH_EXPIRY)
      .sign(JWT_SECRET);

    const response = NextResponse.json({
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    
    response.cookies.set('auth-token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, 
      path: '/',
    });

    response.cookies.set('refresh-token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, 
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } },
      { status: 500 }
    );
  }
}