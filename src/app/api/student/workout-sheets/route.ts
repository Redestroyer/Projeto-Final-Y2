import { NextRequest, NextResponse } from 'next/server';
import { getActiveStudentWorkoutSheets, getStudentWorkoutSheets } from '@/lib/queries/student';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['student']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';

    const sheets = activeOnly
      ? await getActiveStudentWorkoutSheets(auth.sub)
      : await getStudentWorkoutSheets(auth.sub);

    return NextResponse.json({ data: sheets });
  } catch (error) {
    console.error('Get student workout sheets error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}