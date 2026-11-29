'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import { ProgressChart } from '@/components/charts/ProgressChart';

interface WorkoutSheetExercise {
  id_ficha: number;
  id_exercicio: number;
  series: number;
  repeticoes: string;
  cargaKg: number | null;
  exerciseName: string;
  muscleGroup: string;
  equipment: string;
  order: number;
}

interface WorkoutSheet {
  id: number;
  Inicio: string;
  validade: string;
  ativa: boolean;
  cpf_professor: string;
  cpf_aluno: string;
  professorName: string;
  studentName: string;
  exercises: WorkoutSheetExercise[];
}

export default function WorkoutSheetDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sheetId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [sheet, setSheet] = useState<WorkoutSheet | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSheet = async () => {
      try {
        setLoading(true);
        

        const res = await fetch(`/api/professor/workout-sheets/${sheetId}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setSheet(data.data);
        } else if (res.status === 404) {
          setError('Ficha não encontrada');
        } else {
          setError('Erro ao carregar ficha');
        }
      } catch (err) {
        console.error('Failed to fetch workout sheet:', err);
        setError('Erro ao carregar ficha');
      } finally {
        setLoading(false);
      }
    };

    fetchSheet();
  }, [sheetId]);

  const getValidityStatus = (endDate?: string) => {
    if (!endDate) return { status: 'active' as const, label: 'Sem validade', color: 'text-text-secondary' };
    const end = new Date(endDate);
    const today = new Date();
    const diffDays = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { status: 'expired' as const, label: `Vencida há ${Math.abs(diffDays)} dias`, color: 'text-red-600' };
    if (diffDays <= 7) return { status: 'expiring' as const, label: `Vence em ${diffDays} dias`, color: 'text-yellow-600' };
    return { status: 'active' as const, label: `${diffDays} dias restantes`, color: 'text-green-600' };
  };

  if (loading) {
    return (
      <div className="max-w-4xl">
        <PageHeader title="Detalhes da Ficha" description="Carregando..." />
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-light rounded w-1/2"></div>
            <div className="h-10 bg-gray-light rounded w-1/3"></div>
            <div className="h-20 bg-gray-light rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl">
        <PageHeader
          title="Ficha não encontrada"
          description={error}
          action={
            <Button variant="outline" asChild>
              <Link href="/professor/workout-sheets">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!sheet) {
    return (
      <div className="max-w-4xl">
        <PageHeader
          title="Ficha não encontrada"
          description="A ficha solicitada não existe"
          action={
            <Button variant="outline" asChild>
              <Link href="/professor/workout-sheets">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const validity = getValidityStatus(sheet.validade);
  const totalSets = sheet.exercises.reduce((acc, ex) => acc + ex.series, 0);
  const totalExercises = sheet.exercises.length;

  const workoutSheetStatusLabels: Record<string, string> = {
    active: 'Ativa',
    draft: 'Rascunho',
    archived: 'Arquivada',
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={`Ficha #${sheet.id}`}
        description={`Aluno: ${sheet.studentName}`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/professor/workout-sheets">Voltar</Link>
            </Button>
            <Button asChild>
              <Link href={`/professor/workout-sheets/${sheet.id}/edit`}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Editar
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle subtitle="Exercícios da ficha">Exercícios ({totalExercises})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {sheet.exercises.map((exercise, index) => (
              <div
                key={exercise.id_exercicio}
                className="bg-gray-light/50 rounded-lg p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-orange-100 text-orange-700 text-sm font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-text-primary truncate">{exercise.exerciseName}</p>
                      <p className="text-sm text-text-secondary">
                        {exercise.series} séries × {exercise.repeticoes} repetições
                        {exercise.cargaKg && ` • ${exercise.cargaKg}kg`}
                      </p>
                    </div>
                  </div>
                  <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-orange-100 text-orange-700 font-bold text-sm flex items-center justify-center">
                    {exercise.muscleGroup.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
            {sheet.exercises.length === 0 && (
              <p className="text-text-secondary text-center py-8">Nenhum exercício nesta ficha.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle subtitle="Informações da ficha">Resumo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-blue-700 font-semibold text-lg">
                  {sheet.studentName?.charAt(0) || 'A'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-text-primary truncate">{sheet.studentName}</p>
                <p className="text-sm text-text-secondary">CPF: {sheet.cpf_aluno}</p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-neutral">
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Professor</p>
                <p className="mt-1 text-text-primary">{sheet.professorName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Total de séries</p>
                <p className="mt-1 text-2xl font-bold text-text-primary">{totalSets}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Validade</p>
                <p className="mt-1 text-text-primary">{formatDate(sheet.Inicio || '')} a {sheet.validade ? formatDate(sheet.validade) : 'Indeterminado'}</p>
                <p className={`text-sm mt-1 ${validity.color}`}>{validity.label}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Situação</p>
                <p className="mt-1">
                  <Badge variant={
                    validity.status === 'expired' ? 'danger' :
                    validity.status === 'expiring' ? 'warning' :
                    sheet.ativa ? 'success' : 'default'
                  } dot>
                    {validity.status === 'expired' ? 'Vencida' :
                     validity.status === 'expiring' ? 'Vencendo' :
                     sheet.ativa ? 'Ativa' : 'Inativa'}
                  </Badge>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      
      <Card className="mb-8">
        <CardHeader>
          <CardTitle subtitle="Progresso estimado de conclusão">Visualização</CardTitle>
        </CardHeader>
        <CardContent>
          <ProgressChart
            data={sheet.exercises.map((ex, i) => ({
              label: `Ex ${i + 1}`,
              value: ex.series * 10,
            }))}
            type="bar"
            height={200}
            showGrid
          />
        </CardContent>
      </Card>
    </div>
  );
}