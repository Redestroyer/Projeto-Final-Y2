import { NextRequest, NextResponse } from 'next/server';
import { SignJWT } from 'jose';
import type { JWTPayload } from '@/types/user';
import { getJwtSecret, getJwtExpiry, getDefaultSignupRole } from '@/lib/auth-config';
import { emailExists, cpfExists, createStudentUser } from '@/lib/auth-db';
import { getPlanById } from '@/lib/queries/admin';

const JWT_SECRET = getJwtSecret();
const { access: JWT_EXPIRY, refresh: REFRESH_EXPIRY } = getJwtExpiry();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, confirmPassword, cpf, birthDate, sex, planId, planPrice, planDurationDays, terms } = body;

    
    if (!name || !email || !password || !confirmPassword || !cpf || !birthDate || !sex || !planId || !terms) {
      return NextResponse.json(
        { error: { code: 'MISSING_FIELDS', message: 'Todos os campos são obrigatórios' } },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: { code: 'PASSWORD_MISMATCH', message: 'As senhas não coincidem' } },
        { status: 400 }
      );
    }

    if (!terms) {
      return NextResponse.json(
        { error: { code: 'TERMS_REQUIRED', message: 'Você deve aceitar os termos de uso' } },
        { status: 400 }
      );
    }

    
    const cleanedCpf = cpf.replace(/\D/g, '');
    if (cleanedCpf.length !== 11) {
      return NextResponse.json(
        { error: { code: 'INVALID_CPF', message: 'CPF inválido' } },
        { status: 400 }
      );
    }

    
    if (await emailExists(email)) {
      return NextResponse.json(
        { error: { code: 'EMAIL_EXISTS', message: 'Este email já está cadastrado' } },
        { status: 409 }
      );
    }

    if (await cpfExists(cleanedCpf)) {
      return NextResponse.json(
        { error: { code: 'CPF_EXISTS', message: 'Este CPF já está cadastrado' } },
        { status: 409 }
      );
    }

    
    const planIdNum = parseInt(planId, 10);
    const plan = await getPlanById(planIdNum);
    if (!plan) {
      return NextResponse.json(
        { error: { code: 'INVALID_PLAN', message: 'Plano inválido' } },
        { status: 400 }
      );
    }
    if (!plan.Ativo) {
      return NextResponse.json(
        { error: { code: 'PLAN_INACTIVE', message: 'Este plano não está disponível no momento' } },
        { status: 400 }
      );
    }

    
    
    const role = getDefaultSignupRole();

    
    const newUser = await createStudentUser({
      name,
      email,
      password,
      cpf: cleanedCpf,
      birthDate,
      sex,
      planId: planIdNum,
    });

    
    const accessToken = await new SignJWT({
      sub: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(JWT_EXPIRY)
      .sign(JWT_SECRET);

    
    const refreshToken = await new SignJWT({
      sub: newUser.id,
      type: 'refresh',
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime(REFRESH_EXPIRY)
      .sign(JWT_SECRET);

    const response = NextResponse.json({
      data: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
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
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } },
      { status: 500 }
    );
  }
}