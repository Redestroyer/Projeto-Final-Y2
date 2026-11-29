import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getProfessorStudentDetail } from '@/lib/queries/professor';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });

    const studentId = new URL(request.url).searchParams.get('studentId');
    if (!studentId) return NextResponse.json({ error: { code: 'MISSING_STUDENT', message: 'Aluno obrigatório' } }, { status: 400 });

    const student = await getProfessorStudentDetail(studentId, auth.sub);
    if (!student) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Aluno não encontrado' } }, { status: 404 });

    const sessions = await query<{ id: number; date: string | Date; workoutSheetId: number; completed: boolean }>(
      `SELECT tr.id, tr.data as date, tr.id_ficha as workoutSheetId, tr.completo as completed
       FROM TreinoRealizado tr
       JOIN FichaTreino ft ON tr.id_ficha = ft.id
       WHERE ft.cpf_aluno = ? AND ft.cpf_professor = ?
       ORDER BY tr.data DESC, tr.id DESC`,
      [studentId.replace(/\D/g, ''), auth.sub]
    );

    const data = await Promise.all(sessions.map(async (session) => {
      const records = await query<{ id_exercicio: number; series: number }>(
        'SELECT id_exercicio, series FROM RegistroExercicio WHERE id_treinoRealizado = ?',
        [session.id]
      );
      return {
        id: String(session.id),
        date: session.date,
        workoutSheetId: session.workoutSheetId,
        status: session.completed ? 'completed' : 'in_progress',
        exercises: records.map((record) => ({
          id: record.id_exercicio,
          completedSets: Array.from({ length: record.series }, (_, index) => ({ setNumber: index + 1, completed: session.completed })),
        })),
      };
    }));

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Get professor student sessions error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
