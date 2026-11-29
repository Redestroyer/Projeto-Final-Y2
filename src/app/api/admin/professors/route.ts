import { NextRequest, NextResponse } from 'next/server';
import { getProfessors, createProfessor } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';
import { DATE_MASK } from '@/lib/masks';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const result = await getProfessors(search, page, limit);
    return NextResponse.json({ data: result.data, pagination: { page, limit, total: result.total } });
  } catch (error) {
    console.error('Get professors error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const body = await request.json();
    const { name, cpf, birthDate, sex, phone, cref, specialty, email, password, isActive } = body;

    if (!name || !cpf || !birthDate || !sex || !phone || !cref || !specialty || !email || !password) {
      return NextResponse.json({ error: { code: 'MISSING_FIELDS', message: 'Todos os campos são obrigatórios' } }, { status: 400 });
    }

    
    
    if (!DATE_MASK.validateMySQLDate(birthDate)) {
      return NextResponse.json({ error: { code: 'INVALID_DATE', message: 'Data de nascimento inválida' } }, { status: 400 });
    }

    await createProfessor({ name, cpf, birthDate, sex, phone, cref, specialty, email, password, isActive: isActive ?? true });
    return NextResponse.json({ data: { success: true } }, { status: 201 });
  } catch (error) {
    console.error('Create professor error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}