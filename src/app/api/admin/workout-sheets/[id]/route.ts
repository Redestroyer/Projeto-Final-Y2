import { NextRequest, NextResponse } from 'next/server';
import { getAdminWorkoutSheetById, updateAdminWorkoutSheet } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';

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
    const sheetId = parseInt(id, 10);

    if (isNaN(sheetId)) {
      return NextResponse.json({ error: { code: 'INVALID_ID', message: 'ID inválido' } }, { status: 400 });
    }

    const sheet = await getAdminWorkoutSheetById(sheetId);

    if (!sheet) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Ficha não encontrada' } }, { status: 404 });
    }

    return NextResponse.json({ data: sheet });
  } catch (error) {
    console.error('Get admin workout sheet by id error:', error);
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
    const sheetId = parseInt(id, 10);

    if (isNaN(sheetId)) {
      return NextResponse.json({ error: { code: 'INVALID_ID', message: 'ID inválido' } }, { status: 400 });
    }

    const body = await request.json();

    await updateAdminWorkoutSheet(sheetId, body);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Update admin workout sheet error:', error);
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
    const sheetId = parseInt(id, 10);

    if (isNaN(sheetId)) {
      return NextResponse.json({ error: { code: 'INVALID_ID', message: 'ID inválido' } }, { status: 400 });
    }

    
    const { deleteWorkoutSheet } = await import('@/lib/queries/professor');
    await deleteWorkoutSheet(sheetId);

    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Delete admin workout sheet error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}