'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { ProgressChart } from '@/components/charts/ProgressChart';
import { useMobile } from '@/hooks/useMobile';
import { formatDate } from '@/lib/utils';

interface WorkoutSheet {
  id: number;
  Inicio: string;
  validade: string;
  ativa: boolean;
  cpf_professor: string;
  cpf_aluno: string;
  exercises: Array<{
    id_exercicio: number;
    series: number;
    repeticoes: string;
    cargaKg: number | null;
    exerciseName: string;
    muscleGroup: string;
    equipment: string;
  }>;
  completionRate: number;
}

const workoutSheetStatusLabels: Record<string, string> = {
  active: 'Ativa',
  expired: 'Expirada',
  inactive: 'Inativa',
  true: 'Ativa',
  false: 'Inativa',
};

const frequencyLabels: Record<string, string> = {
  '3x_week': '3x por semana',
  '5x_week': '5x por semana',
  'daily': 'Diária',
};

export default function StudentWorkoutSheetsPage() {
  const isMobile = useMobile('lg');
  const [sheets, setSheets] = useState<WorkoutSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeOnly, setActiveOnly] = useState(false);

  useEffect(() => {
    const fetchSheets = async () => {
      try {
        setLoading(true);
        

        const res = await fetch(`/api/student/workout-sheets?active=${activeOnly}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setSheets(data.data || []);
        } else {
          setError('Erro ao carregar fichas');
        }
      } catch (err) {
        console.error('Failed to fetch workout sheets:', err);
        setError('Erro ao carregar fichas');
      } finally {
        setLoading(false);
      }
    };

    fetchSheets();
  }, [activeOnly]);

  const getStatus = (sheet: WorkoutSheet) => {
    if (!sheet.ativa) return 'inactive';
    const validityDate = new Date(sheet.validade);
    if (validityDate < new Date()) return 'expired';
    return 'active';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="text-center p-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Minhas Fichas de Treino"
        description="Visualize e acesse suas fichas de treino"
        action={
          <Button variant="outline" size="sm" onClick={() => setActiveOnly(!activeOnly)}>
            {activeOnly ? 'Ver todas' : 'Apenas ativas'}
          </Button>
        }
      />

      
      {isMobile && (
        <div className="space-y-4 pb-24">
          {sheets.length > 0 ? (
            sheets.map((sheet) => (
              <Card key={sheet.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-text-primary">Ficha #{sheet.id}</h3>
                      <p className="text-sm text-text-secondary mt-1">
                        Iniciada em {formatDate(sheet.Inicio)} • Validade até {formatDate(sheet.validade)}
                      </p>
                    </div>
                    <Badge variant={getStatus(sheet) === 'active' ? 'success' : getStatus(sheet) === 'expired' ? 'warning' : 'default'} dot>
                      {workoutSheetStatusLabels[getStatus(sheet)]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-text-secondary">{sheet.exercises.length} exercícios</span>
                      <span className="font-medium text-text-primary">Progresso: {sheet.completionRate}%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-text-secondary">Validade</span>
                      <span className="font-medium text-text-primary">
                        {formatDate(sheet.Inicio)} - {formatDate(sheet.validade)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-text-secondary">Conclusão</span>
                      <span className="font-medium text-text-primary">{sheet.completionRate}%</span>
                    </div>
                    <ProgressChart
                      data={[{ label: 'Progresso', value: sheet.completionRate }]}
                      type="bar"
                      height={60}
                      showGrid={false}
                    />
                    <div className="space-y-2">
                      {sheet.exercises.slice(0, 3).map((exercise, index) => (
                        <div key={index} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded-lg">
                          <span className="text-text-primary">{exercise.exerciseName}</span>
                          <span className="text-text-secondary">{exercise.series} séries × {exercise.repeticoes}</span>
                        </div>
                      ))}
                      {sheet.exercises.length > 3 && (
                        <span className="text-sm text-text-secondary">+ {sheet.exercises.length - 3} exercícios</span>
                      )}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-3">
                  <Button className="w-full" asChild disabled={getStatus(sheet) !== 'active'}>
                    <Link href={`/student/training/start?sheet=${sheet.id}`}>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      {getStatus(sheet) === 'active' ? 'Registrar treino da ficha' : 'Ficha inativa'}
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="text-lg font-semibold text-text-primary mb-2">Nenhuma ficha de treino</h3>
                <p className="text-text-secondary mb-6">Peça ao seu professor para criar uma ficha de treino para você.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      
      {!isMobile && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sheets.map((sheet) => (
              <Card key={sheet.id} className="h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-text-primary">Ficha #{sheet.id}</h3>
                      <p className="text-sm text-text-secondary mt-1">
                        Iniciada em {formatDate(sheet.Inicio)} • Validade até {formatDate(sheet.validade)}
                      </p>
                    </div>
                    <Badge variant={getStatus(sheet) === 'active' ? 'success' : getStatus(sheet) === 'expired' ? 'warning' : 'default'} dot>
                      {workoutSheetStatusLabels[getStatus(sheet)]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-text-secondary">{sheet.exercises.length} exercícios</span>
                      <span className="font-medium text-text-primary">Progresso: {sheet.completionRate}%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-text-secondary">Validade</span>
                      <span className="font-medium text-text-primary">
                        {formatDate(sheet.Inicio)} - {formatDate(sheet.validade)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-text-secondary">Conclusão</span>
                      <span className="font-medium text-text-primary">{sheet.completionRate}%</span>
                    </div>
                    <ProgressChart
                      data={[{ label: 'Progresso', value: sheet.completionRate }]}
                      type="bar"
                      height={60}
                      showGrid={false}
                    />
                  </div>
                </CardContent>
                <CardFooter className="pt-3">
                  <Button className="w-full" asChild disabled={getStatus(sheet) !== 'active'}>
                    <Link href={`/student/training/start?sheet=${sheet.id}`}>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Iniciar Treino
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {sheets.length === 0 && (
            <Card className="text-center py-12">
              <CardContent>
                <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="text-lg font-semibold text-text-primary mb-2">Nenhuma ficha de treino</h3>
                <p className="text-text-secondary mb-6">Peça ao seu professor para criar uma ficha de treino para você.</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}