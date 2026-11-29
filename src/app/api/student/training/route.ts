import { NextRequest, NextResponse } from 'next/server';
import { getStudentTrainingHistory, createTrainingSession, StudentWorkoutSheetUnavailableError } from '@/lib/queries/student';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['student']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const result = await getStudentTrainingHistory(auth.sub, page, limit);
    return NextResponse.json({ data: result.data, pagination: { page, limit, total: result.total } });
  } catch (error) {
    console.error('Get student training history error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['student']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const body: unknown = await request.json();
    const sheetId = typeof body === 'object' && body !== null && 'sheetId' in body
      ? Number(body.sheetId)
      : NaN;

    if (!Number.isSafeInteger(sheetId) || sheetId <= 0) {
      return NextResponse.json({ error: { code: 'BAD_REQUEST', message: 'ID da ficha é obrigatório' } }, { status: 400 });
    }

    const trainingId = await createTrainingSession({ sheetId, studentCpf: auth.sub });
    return NextResponse.json({ data: { id: trainingId, success: true } }, { status: 201 });
  } catch (error) {
    if (error instanceof StudentWorkoutSheetUnavailableError) {
      return NextResponse.json({ error: { code: 'SHEET_NOT_FOUND', message: 'Ficha não encontrada ou indisponível' } }, { status: 404 });
    }
    console.error('Create training session error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
