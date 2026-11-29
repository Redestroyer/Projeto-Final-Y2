import { NextRequest, NextResponse } from 'next/server';
import { getExerciseById, updateExercise, deleteExercise } from '@/lib/queries/professor';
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
    const exercise = await getExerciseById(parseInt(id, 10));

    if (!exercise) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Exercício não encontrado' } }, { status: 404 });
    }

    return NextResponse.json({ data: exercise });
  } catch (error) {
    console.error('Get exercise error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    await updateExercise(parseInt(id, 10), body);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Update exercise error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { id } = await params;
    await deleteExercise(parseInt(id, 10));
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Delete exercise error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}