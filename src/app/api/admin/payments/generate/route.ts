import { NextRequest, NextResponse } from 'next/server';
import { generateCurrentMonthPayments } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const created = await generateCurrentMonthPayments();
    return NextResponse.json({ data: { created } });
  } catch (error) {
    console.error('Generate monthly payments error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}
