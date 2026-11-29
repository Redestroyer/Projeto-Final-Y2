import { NextRequest, NextResponse } from 'next/server';
import { getExercises, createExercise } from '@/lib/queries/professor';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['admin', 'professor']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const muscleGroup = searchParams.get('muscleGroup') || undefined;
    const equipment = searchParams.get('equipment') || undefined;
    const difficulty = searchParams.get('difficulty') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const result = await getExercises(search, muscleGroup, equipment, difficulty, page, limit);
    return NextResponse.json({ data: result.data, pagination: { page, limit, total: result.total } });
  } catch (error) {
    console.error('Get exercises error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, muscleGroup, equipment, difficulty, instructions } = body;

    if (!name || !muscleGroup || !equipment || !difficulty) {
      return NextResponse.json({ error: { code: 'MISSING_FIELDS', message: 'Campos obrigatórios faltando' } }, { status: 400 });
    }

    const id = await createExercise({ name, description, muscleGroup, equipment, difficulty, instructions: instructions || [] });
    return NextResponse.json({ data: { id, success: true } }, { status: 201 });
  } catch (error) {
    console.error('Create exercise error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
