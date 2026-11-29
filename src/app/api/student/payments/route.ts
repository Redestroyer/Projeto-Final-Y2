import { NextRequest, NextResponse } from 'next/server';
import { getStudentPayments, getStudentCurrentPaymentStatus } from '@/lib/queries/student';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['student']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'list';

    let data: unknown;

    switch (type) {
      case 'status':
        data = await getStudentCurrentPaymentStatus(auth.sub);
        break;
      case 'list':
      default:
        data = await getStudentPayments(auth.sub);
        break;
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Get student payments error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}