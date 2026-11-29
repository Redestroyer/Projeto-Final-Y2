import { NextRequest, NextResponse } from 'next/server';
import { getProfessorStudentDetail } from '@/lib/queries/professor';
import { getPlanById } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });

    const { id } = await params;
    const student = await getProfessorStudentDetail(id, auth.sub);
    if (!student) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Aluno não encontrado' } }, { status: 404 });

    const plan = await getPlanById(student.idPlano);
    if (!plan) return NextResponse.json({ data: null });

    return NextResponse.json({ data: {
      id: plan.id,
      name: plan.Nome,
      description: plan.Cobranca || '',
      price: Number(plan.Valor),
      durationMonths: plan.DuracaoMeses,
      dueDay: plan.DiaVencimento,
      billingType: plan.Cobranca,
      isActive: plan.Ativo,
    } });
  } catch (error) {
    console.error('Get professor student plan error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
