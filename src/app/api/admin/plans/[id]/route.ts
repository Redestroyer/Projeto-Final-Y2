import { NextRequest, NextResponse } from 'next/server';
import { getPlanById, updatePlan, deletePlan } from '@/lib/queries/admin';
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
    const plan = await getPlanById(parseInt(id, 10));

    if (!plan) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Plano não encontrado' } }, { status: 404 });
    }

    return NextResponse.json({ data: {
      ...plan,
      name: plan.Nome,
      description: plan.Cobranca || '',
      price: Number(plan.Valor),
      durationMonths: plan.DuracaoMeses,
      dueDay: plan.DiaVencimento,
      billingType: plan.Cobranca,
      isActive: plan.Ativo,
    } });
  } catch (error) {
    console.error('Get plan error:', error);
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

    await updatePlan(parseInt(id, 10), body);
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Update plan error:', error);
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
    await deletePlan(parseInt(id, 10));
    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Delete plan error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
