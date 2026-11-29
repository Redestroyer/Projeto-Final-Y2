import { NextRequest, NextResponse } from 'next/server';
import { getStudentFrequency, getExerciseUsage } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';

    if (type === 'frequency') {
      const data = await getStudentFrequency();
      return NextResponse.json({ data });
    }

    if (type === 'exercises') {
      const data = await getExerciseUsage();
      return NextResponse.json({ data });
    }

    const [frequency, exercises] = await Promise.all([
      getStudentFrequency(),
      getExerciseUsage(),
    ]);

    return NextResponse.json({ data: { frequency, exercises } });
  } catch (error) {
    console.error('Get admin reports error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}