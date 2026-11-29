import { NextResponse } from 'next/server';
import { getPlans } from '@/lib/queries/admin';

export async function GET() {
  try {
    
    const result = await getPlans(undefined, 1, 100);

    
    const activePlans = result.data.filter(plan => plan.Ativo);

    
    const publicPlans = activePlans.map(plan => ({
      id: plan.id.toString(),
      name: plan.Nome,
      price: plan.Valor,
      durationDays: plan.DuracaoMeses * 30, 
      description: plan.Cobranca || '', 
      features: getPlanFeatures(plan),
      maxWorkoutSheets: getMaxWorkoutSheets(plan),
    }));

    return NextResponse.json({ data: publicPlans });
  } catch (error) {
    console.error('Get public plans error:', error);
    return NextResponse.json(
      { error: { code: 'SERVER_ERROR', message: 'Erro interno do servidor' } },
      { status: 500 }
    );
  }
}

function getPlanFeatures(plan: { Nome: string; DuracaoMeses: number; Cobranca: string | null }): string[] {
  const baseFeatures = [
    'Acesso a todos os equipamentos',
    'Aulas coletivas ilimitadas',
    'Acompanhamento via app',
  ];

  
  const nomeLower = plan.Nome.toLowerCase();

  if (nomeLower.includes('anual') || plan.DuracaoMeses >= 12) {
    return [
      ...baseFeatures,
      'Fichas de treino ilimitadas',
      'Avaliação física mensal',
      'Personal trainer 1x por mês',
      'Acesso à sauna e piscina',
    ];
  }

  if (nomeLower.includes('trimestral') || plan.DuracaoMeses >= 3) {
    return [
      ...baseFeatures,
      '3 fichas de treino personalizadas',
      'Avaliação física trimestral',
    ];
  }

  
  return [
    ...baseFeatures,
    '1 ficha de treino personalizada',
  ];
}

function getMaxWorkoutSheets(plan: { Nome: string; DuracaoMeses: number }): number {
  const nomeLower = plan.Nome.toLowerCase();

  if (nomeLower.includes('anual') || plan.DuracaoMeses >= 12) {
    return 999; 
  }

  if (nomeLower.includes('trimestral') || plan.DuracaoMeses >= 3) {
    return 3;
  }

  return 1; 
}