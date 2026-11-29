import { NextRequest, NextResponse } from 'next/server';
import { getProfessorStudentDetail } from '@/lib/queries/professor';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { id } = await params;
    const student = await getProfessorStudentDetail(id, auth.sub);

    if (!student) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Aluno não encontrado' } }, { status: 404 });
    }

    return NextResponse.json({ data: {
      ...student,
      id: student.CPF,
      name: student.Nome,
      email: student.Email,
      phone: student.Telefone,
      birthDate: student.dataNasc,
      address: null,
      emergencyContact: null,
      medicalNotes: null,
      planId: String(student.idPlano),
      professorId: student.CPFProfessor,
      enrollmentDate: null,
      createdAt: null,
      isActive: student.Ativo,
    } });
  } catch (error) {
    console.error('Get professor student error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
