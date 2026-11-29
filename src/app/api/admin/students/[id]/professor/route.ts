import { NextRequest, NextResponse } from 'next/server';
import { getStudentById, getProfessorById } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });

    const { id } = await params;
    const student = await getStudentById(id);
    if (!student) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Aluno não encontrado' } }, { status: 404 });
    if (!student.CPFProfessor) return NextResponse.json({ data: null });

    const professor = await getProfessorById(student.CPFProfessor);
    if (!professor) return NextResponse.json({ data: null });

    return NextResponse.json({ data: {
      id: professor.CPF,
      name: professor.Nome,
      specialty: professor.Especialidade || '',
      email: professor.Email,
      studentsCount: professor.studentsCount,
      workoutSheetsCount: professor.workoutSheetsCount,
    } });
  } catch (error) {
    console.error('Get student professor error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
