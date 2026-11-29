import { NextRequest, NextResponse } from 'next/server';
import { getStudentWorkoutSheetById } from '@/lib/queries/student';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request, ['student']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { id } = await params;
    const sheetId = parseInt(id, 10);

    if (!Number.isSafeInteger(sheetId) || sheetId <= 0) {
      return NextResponse.json({ error: { code: 'INVALID_ID', message: 'ID da ficha inválido' } }, { status: 400 });
    }

    const sheet = await getStudentWorkoutSheetById(sheetId, auth.sub);

    if (!sheet) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Ficha não encontrada' } }, { status: 404 });
    }

    return NextResponse.json({
      data: {
        id: sheet.id,
        exercises: sheet.exercises,
        completionRate: sheet.completionRate
      }
    });
  } catch (error) {
    console.error('Get workout sheet detail error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
