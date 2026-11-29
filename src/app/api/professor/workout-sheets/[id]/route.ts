import { NextRequest, NextResponse } from 'next/server';
import { getWorkoutSheetById, updateWorkoutSheet, deleteWorkoutSheet } from '@/lib/queries/professor';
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
    const sheet = await getWorkoutSheetById(parseInt(id, 10));

    if (!sheet) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Ficha não encontrada' } }, { status: 404 });
    }

    
    if (sheet.cpf_professor !== auth.sub) {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Acesso negado' } }, { status: 403 });
    }

    return NextResponse.json({ data: sheet });
  } catch (error) {
    console.error('Get workout sheet error:', error);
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

    
    const sheet = await getWorkoutSheetById(parseInt(id, 10));
    if (!sheet || sheet.cpf_professor !== auth.sub) {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Acesso negado' } }, { status: 403 });
    }

    await updateWorkoutSheet(parseInt(id, 10), body);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Update workout sheet error:', error);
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

    
    const sheet = await getWorkoutSheetById(parseInt(id, 10));
    if (!sheet || sheet.cpf_professor !== auth.sub) {
      return NextResponse.json({ error: { code: 'FORBIDDEN', message: 'Acesso negado' } }, { status: 403 });
    }

    await deleteWorkoutSheet(parseInt(id, 10));
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Delete workout sheet error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}