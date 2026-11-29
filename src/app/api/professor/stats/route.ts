import { NextRequest, NextResponse } from 'next/server';
import { getProfessorStats, getAttentionStudents, getExpiringSheets } from '@/lib/queries/professor';
import { verifyAuth } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyAuth(request, ['professor']);
    if (!auth) {
      return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } }, { status: 401 });
    }

    const [stats, attentionStudents, expiringSheets] = await Promise.all([
      getProfessorStats(auth.sub),
      getAttentionStudents(auth.sub),
      getExpiringSheets(auth.sub),
    ]);

    return NextResponse.json({
      data: {
        stats,
        attentionStudents,
        expiringSheets,
      }
    });
  } catch (error) {
    console.error('Get professor stats error:', error);
    return NextResponse.json({ error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } }, { status: 500 });
  }
}