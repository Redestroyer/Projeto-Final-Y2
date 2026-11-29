import { NextRequest, NextResponse } from 'next/server';
import { getProfessorStudentDetail } from '@/lib/queries/professor';
import { getStudentProgress } from '@/lib/queries/student';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });

    const studentId = new URL(request.url).searchParams.get('studentId');
    if (!studentId) return NextResponse.json({ error: { code: 'MISSING_STUDENT', message: 'Aluno obrigatório' } }, { status: 400 });
    const student = await getProfessorStudentDetail(studentId, auth.sub);
    if (!student) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Aluno não encontrado' } }, { status: 404 });

    const metrics = await getStudentProgress(studentId.replace(/\D/g, ''));
    return NextResponse.json({ data: {
      completionRate: metrics.completionRate,
      currentStreak: metrics.currentStreak,
      favoriteMuscleGroup: metrics.favoriteMuscleGroup,
    } });
  } catch (error) {
    console.error('Get professor student progress metrics error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
