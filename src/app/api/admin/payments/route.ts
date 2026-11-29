import { NextRequest, NextResponse } from 'next/server';
import { getPayments, createPayment } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const status = searchParams.get('status') || undefined;
    const studentId = searchParams.get('studentId') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const result = await getPayments(search, status, page, limit, studentId);
    return NextResponse.json({ data: result.data, pagination: { page, limit, total: result.total } });
  } catch (error) {
    console.error('Get payments error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const body = await request.json();
    const { studentId, planId, amount, status, paymentMethod, dueDate, paidAt } = body;

    if (!studentId || !planId || !amount || !status || !paymentMethod || !dueDate) {
      return NextResponse.json({ error: { code: 'MISSING_FIELDS', message: 'Todos os campos são obrigatórios' } }, { status: 400 });
    }

    const id = await createPayment({ studentId, planId: parseInt(planId, 10), amount, status, paymentMethod, dueDate, paidAt });
    return NextResponse.json({ data: { id, success: true } }, { status: 201 });
  } catch (error) {
    console.error('Create payment error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
