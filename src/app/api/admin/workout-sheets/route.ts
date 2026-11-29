import { NextRequest, NextResponse } from 'next/server';
import { getAdminWorkoutSheets, createAdminWorkoutSheet } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const professorId = searchParams.get('professorId') || undefined;
    const studentId = searchParams.get('studentId') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const result = await getAdminWorkoutSheets(search, page, limit, professorId, studentId);
    return NextResponse.json({ data: result.data, pagination: { page, limit, total: result.total } });
  } catch (error) {
    console.error('Get admin workout sheets error:', error);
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
    const { startDate, endDate, professorCpf, studentCpf, exercises } = body;

    if (!startDate || !endDate || !professorCpf || !studentCpf || !exercises || exercises.length === 0) {
      return NextResponse.json({ error: { code: 'MISSING_FIELDS', message: 'Campos obrigatórios faltando' } }, { status: 400 });
    }

    const id = await createAdminWorkoutSheet({ startDate, endDate, professorCpf, studentCpf, exercises });
    return NextResponse.json({ data: { id, success: true } }, { status: 201 });
  } catch (error) {
    console.error('Create admin workout sheet error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
