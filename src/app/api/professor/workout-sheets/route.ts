import { NextRequest, NextResponse } from 'next/server';
import { getWorkoutSheets, createWorkoutSheet, isStudentAssignedToProfessor } from '@/lib/queries/professor';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const studentId = searchParams.get('studentId') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const result = await getWorkoutSheets(auth.sub, search, page, limit, studentId);
    return NextResponse.json({ data: result.data, pagination: { page, limit, total: result.total } });
  } catch (error) {
    console.error('Get workout sheets error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const body = await request.json();
    const { startDate, endDate, studentCpf, exercises } = body;

    if (!startDate || !endDate || !studentCpf || !exercises || exercises.length === 0) {
      return NextResponse.json({ error: { code: 'MISSING_FIELDS', message: 'Campos obrigatórios faltando' } }, { status: 400 });
    }

    
    const isAssigned = await isStudentAssignedToProfessor(studentCpf, auth.sub);
    if (!isAssigned) {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Este aluno não está vinculado a você' } }, { status: 403 });
    }

    
    
    const existingSheets = await getWorkoutSheets(auth.sub);
    const studentSheets = existingSheets.data.filter(s => s.cpf_aluno === studentCpf && s.ativa);
    const typesUsed = new Set(studentSheets.map(s => s.id)); 

    const id = await createWorkoutSheet({ startDate, endDate, professorCpf: auth.sub, studentCpf, exercises });
    return NextResponse.json({ data: { id, success: true } }, { status: 201 });
  } catch (error) {
    console.error('Create workout sheet error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
