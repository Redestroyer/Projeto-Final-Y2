import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify, SignJWT } from 'jose';
import type { JWTPayload } from '@/types/user';
import { getJwtSecret, getJwtExpiry } from '@/lib/auth-config';
import { findUserById } from '@/lib/auth-db';

const JWT_SECRET = getJwtSecret();
const { access: JWT_EXPIRY, refresh: REFRESH_EXPIRY } = getJwtExpiry();

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refresh-token')?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Refresh token não encontrado' } },
        { status: 401 }
      );
    }

    try {
      const { payload } = await jwtVerify(refreshToken, JWT_SECRET);

      if (payload.type !== 'refresh') {
        return NextResponse.json(
          { error: { code: 'INVALID_TOKEN', message: 'Token de refresh inválido' } },
          { status: 401 }
        );
      }

      
      const user = await findUserById(payload.sub as string);
      if (!user) {
        return NextResponse.json(
          { error: { code: 'USER_NOT_FOUND', message: 'Usuário não encontrado' } },
          { status: 404 }
        );
      }

      
      const newAccessToken = await new SignJWT({
        sub: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime(JWT_EXPIRY)
        .sign(JWT_SECRET);

      
      const newRefreshToken = await new SignJWT({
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

      
      response.cookies.set('auth-token', newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, 
        path: '/',
      });

      response.cookies.set('refresh-token', newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, 
        path: '/',
      });

      return response;
    } catch {
      
      const response = NextResponse.json(
        { error: { code: 'INVALID_TOKEN', message: 'Refresh token inválido ou expirado' } },
        { status: 401 }
      );
      response.cookies.delete('auth-token');
      response.cookies.delete('refresh-token');
      return response;
    }
  } catch (error) {
    console.error('Refresh error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } },
      { status: 500 }
    );
  }
}