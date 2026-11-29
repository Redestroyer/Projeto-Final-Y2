import { NextRequest, NextResponse } from 'next/server';
import { getStudentById, updateStudent, deleteStudent } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';
import { DATE_MASK } from '@/lib/masks';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { id } = await params;
    const student = await getStudentById(id);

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
    console.error('Get student error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    
    if (body.birthDate && !DATE_MASK.validateMySQLDate(body.birthDate)) {
      return NextResponse.json({ error: { code: 'INVALID_DATE', message: 'Data de nascimento inválida' } }, { status: 400 });
    }

    await updateStudent(id, body);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Update student error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { id } = await params;
    await deleteStudent(id);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Delete student error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
