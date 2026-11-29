import { NextRequest, NextResponse } from 'next/server';
import { getPlans, createPlan } from '@/lib/queries/admin';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['admin']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const result = await getPlans(search, page, limit);
    return NextResponse.json({ data: result.data, pagination: { page, limit, total: result.total } });
  } catch (error) {
    console.error('Get plans error:', error);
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
    const { name, durationMonths, price, dueDay, billingType, description, isActive } = body;

    if (!name || !durationMonths || !price || !dueDay || !billingType) {
      return NextResponse.json({ error: { code: 'MISSING_FIELDS', message: 'Todos os campos são obrigatórios' } }, { status: 400 });
    }

    const id = await createPlan({ name, durationMonths, price, dueDay, billingType, description, isActive: isActive ?? true });
    return NextResponse.json({ data: { id, success: true } }, { status: 201 });
  } catch (error) {
    console.error('Create plan error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}