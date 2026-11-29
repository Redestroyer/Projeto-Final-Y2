import { NextRequest, NextResponse } from 'next/server';
import { getProfessorById, updateProfessor, deleteProfessor } from '@/lib/queries/admin';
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
    const professor = await getProfessorById(id);

    if (!professor) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Professor não encontrado' } }, { status: 404 });
    }

    return NextResponse.json({ data: professor });
  } catch (error) {
    console.error('Get professor error:', error);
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

    await updateProfessor(id, body);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Update professor error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function PATCH(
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

    
    await updateProfessor(id, body);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Patch professor error:', error);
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
    await deleteProfessor(id);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Delete professor error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}