import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import type { JWTPayload } from '@/types/user';
import { getJwtSecret } from '@/lib/auth-config';
import { findUserById } from '@/lib/auth-db';

const JWT_SECRET = getJwtSecret();

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: { code: 'UNAUTHORIZED', message: 'Não autenticado' } },
        { status: 401 }
      );
    }

    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);

      
      const user = await findUserById(payload.sub as string);
      if (!user) {
        return NextResponse.json(
          { error: { code: 'USER_NOT_FOUND', message: 'Usuário não encontrado' } },
          { status: 404 }
        );
      }

      return NextResponse.json({
        data: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      });
    } catch {
      return NextResponse.json(
        { error: { code: 'INVALID_TOKEN', message: 'Token inválido ou expirado' } },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('Me error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } },
      { status: 500 }
    );
  }
}