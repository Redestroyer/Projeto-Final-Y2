import { NextRequest, NextResponse } from 'next/server';
import { getTrainingDetail, updateTrainingSession, saveExerciseRecord } from '@/lib/queries/student';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request, ['student']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { id } = await params;
    const trainingId = parseInt(id, 10);

    const detail = await getTrainingDetail(trainingId, auth.sub);

    if (!detail) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Treino não encontrado' } }, { status: 404 });
    }

    return NextResponse.json({ data: detail });
  } catch (error) {
    console.error('Get training detail error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verifyAuth(request, ['student']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { id } = await params;
    const trainingId = parseInt(id, 10);
    const body = await request.json();

    await updateTrainingSession(trainingId, auth.sub, {
      completo: body.completo,
    });

    
    if (body.exercises && Array.isArray(body.exercises)) {
      for (const ex of body.exercises) {
        await saveExerciseRecord({
          trainingId,
          exerciseId: ex.exerciseId,
          series: ex.series,
          reps: ex.reps,
          weight: ex.weight,
          studentCpf: auth.sub,
        });
      }
    }

    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Update training session error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}