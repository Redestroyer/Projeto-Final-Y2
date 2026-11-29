import { NextRequest, NextResponse } from 'next/server';
import { getStudentProgress, getExerciseProgress, getStudentDashboardStats } from '@/lib/queries/student';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['student']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'overview';
    const exerciseId = searchParams.get('exerciseId');

    let data: unknown;

    switch (type) {
      case 'overview':
        data = await getStudentDashboardStats(auth.sub);
        break;
      case 'exercises':
        data = await getExerciseProgress(auth.sub, exerciseId ? parseInt(exerciseId, 10) : undefined);
        break;
      case 'metrics':
        data = await getStudentProgress(auth.sub);
        break;
      default:
        return NextResponse.json({ error: { code: 'BAD_REQUEST', message: 'Tipo inválido' } }, { status: 400 });
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Get student progress error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}