import { NextRequest, NextResponse } from 'next/server';
import { queryOne } from '@/lib/db';
import { updatePayment } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';
import { DATE_MASK } from '@/lib/masks';

const paymentMethods = ['credit_card', 'pix', 'boleto', 'cash'];
const paymentStatuses = ['completed', 'pending', 'overdue'] as const;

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
    const paymentId = Number(id);
    if (!Number.isSafeInteger(paymentId) || paymentId <= 0) {
      return NextResponse.json({ error: { code: 'INVALID_ID', message: 'ID inválido' } }, { status: 400 });
    }

    const payment = await queryOne(
      `SELECT m.*, u.Nome as studentName, pl.Nome as planName
       FROM Mensalidade m
       JOIN Usuario u ON m.CPFAluno = u.CPF
       JOIN Plano pl ON m.idPlano = pl.id
       WHERE m.id = ?`,
      [paymentId]
    );
    if (!payment) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Mensalidade não encontrada' } }, { status: 404 });
    }

    return NextResponse.json({ data: payment });
  } catch (error) {
    console.error('Get payment error:', error);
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
    const paymentId = Number(id);
    if (!Number.isSafeInteger(paymentId) || paymentId <= 0) {
      return NextResponse.json({ error: { code: 'INVALID_ID', message: 'ID inválido' } }, { status: 400 });
    }

    const body: unknown = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: { code: 'INVALID_BODY', message: 'Dados inválidos' } }, { status: 400 });
    }

    const values = body as Record<string, unknown>;
    if (!paymentStatuses.includes(values.status as typeof paymentStatuses[number])) {
      return NextResponse.json({ error: { code: 'INVALID_STATUS', message: 'Status de pagamento inválido' } }, { status: 400 });
    }
    if (values.paymentMethod !== undefined && !paymentMethods.includes(String(values.paymentMethod))) {
      return NextResponse.json({ error: { code: 'INVALID_METHOD', message: 'Método de pagamento inválido' } }, { status: 400 });
    }
    if (values.paidAt !== undefined && values.paidAt !== null &&
        (typeof values.paidAt !== 'string' || !DATE_MASK.validateMySQLDate(values.paidAt))) {
      return NextResponse.json({ error: { code: 'INVALID_DATE', message: 'Data de pagamento inválida' } }, { status: 400 });
    }

    const updated = await updatePayment(paymentId, {
      status: values.status as typeof paymentStatuses[number],
      paymentMethod: values.paymentMethod as string | undefined,
      paidAt: values.paidAt as string | null | undefined,
    });
    if (!updated) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Mensalidade não encontrada' } }, { status: 404 });
    }

    return NextResponse.json({ data: { success: true } });
  } catch (error) {
    console.error('Update payment error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
