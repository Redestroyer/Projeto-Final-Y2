'use client';

import { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { ProgressChart, EvolutionChart } from '@/components/charts/ProgressChart';
import { muscleGroupLabels } from '@/lib/labels';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useMobile } from '@/hooks/useMobile';
import { cn } from '@/lib/utils';
import { Table, Pagination } from '@/components/ui/Table';

interface ProgressMetrics {
  totalWorkouts: number;
  completedWorkouts: number;
  totalVolume: number;
  currentStreak: number;
  longestStreak: number;
  favoriteMuscleGroup: string;
  completionRate: number;
  weeklyProgress: Array<{
    week: string;
    workoutsCompleted: number;
    workoutsPlanned: number;
    volume: number;
  }>;
  monthlyVolume: Array<{
    month: string;
    volume: number;
    workouts: number;
  }>;
}

interface ExerciseProgress {
  exerciseId: number;
  exerciseName: string;
  muscleGroup: string;
  history: Array<{
    date: string;
    volume: number;
    maxWeight: number;
    totalReps: number;
    sets: number;
  }>;
  currentMax: number;
  progressRate: number;
}

export default function StudentProgressPage() {
  const isMobile = useMobile('lg');
  const [metrics, setMetrics] = useState<ProgressMetrics | null>(null);
  const [exercises, setExercises] = useState<ExerciseProgress[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        setLoading(true);
        

        const [metricsRes, exercisesRes] = await Promise.all([
          fetch('/api/student/progress?type=metrics', { credentials: 'include' }),
          fetch('/api/student/progress?type=exercises', { credentials: 'include' }),
        ]);

        if (metricsRes.ok) {
          const data = await metricsRes.json();
          setMetrics(data.data);
        }
        if (exercisesRes.ok) {
          const data = await exercisesRes.json();
          setExercises(data.data || []);
          if (data.data && data.data.length > 0) {
            setSelectedExercise(data.data[0].exerciseId.toString());
          }
        }
      } catch (err) {
        console.error('Failed to fetch progress:', err);
        setError('Erro ao carregar progresso');
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, []);

  const stats = useMemo(() => [
    {
      title: 'Total de Treinos',
      value: metrics?.totalWorkouts || 0,
      change: `${metrics?.completedWorkouts || 0} concluídos`,
      changeType: 'positive' as const,
    },
    {
      title: 'Streak Atual',
      value: `${metrics?.currentStreak || 0} dias`,
      change: `Recorde: ${metrics?.longestStreak || 0} dias`,
      changeType: 'positive' as const,
    },
    {
      title: 'Volume Total',
      value: metrics?.totalVolume ? `${(metrics.totalVolume / 1000).toFixed(1)}k kg` : '0 kg',
      change: 'Carga total movida',
      changeType: 'neutral' as const,
    },
    {
      title: 'Grupo Favorito',
      value: metrics?.favoriteMuscleGroup ? muscleGroupLabels[metrics.favoriteMuscleGroup as keyof typeof muscleGroupLabels] || metrics.favoriteMuscleGroup : 'N/A',
      change: 'Mais treinado',
      changeType: 'neutral' as const,
    },
  ], [metrics]);

  const weeklyData = useMemo(() =>
    metrics?.weeklyProgress.map(w => ({
      label: w.week.replace('2024-W', 'Sem ').replace('2025-W', 'Sem '),
      value: w.workoutsCompleted,
    })) || [], [metrics]);

  const monthlyVolumeData = useMemo(() =>
    metrics?.monthlyVolume.map(m => ({
      label: m.month.replace('2024-', '').replace('2025-', ''),
      value: m.volume / 1000,
    })) || [], [metrics]);

  const exerciseProgressData = useMemo(() =>
    exercises.map(e => ({
      label: e.exerciseName.length > 15 ? e.exerciseName.substring(0, 15) + '...' : e.exerciseName,
      value: e.progressRate,
    })), [exercises]);

  const selectedExerciseData = exercises.find(e => e.exerciseId.toString() === selectedExercise);

  const evolutionData = useMemo(() =>
    exercises.flatMap(exercise =>
      exercise.history.map(h => ({
        date: h.date,
        exerciseName: exercise.exerciseName,
        weight: h.maxWeight,
        volume: h.volume,
      }))
    ), [exercises]);

  if (loading) {
    return (
      <div className={isMobile ? 'pb-24' : ''}>
        <div className="min-h-screen bg-gray-light flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={isMobile ? 'pb-24' : ''}>
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={isMobile ? 'pb-24' : ''}>
      <PageHeader
        title="Progresso"
        description="Acompanhe sua evolução nos treinos"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-text-primary">Treinos por Semana</h3>
          </CardHeader>
          <CardContent>
            <ProgressChart
              data={weeklyData}
              type="bar"
              height={300}
              showGrid
            />
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-text-primary">Volume Mensal (toneladas)</h3>
          </CardHeader>
          <CardContent>
            <ProgressChart
              data={monthlyVolumeData}
              type="area"
              height={300}
              showGrid
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-text-primary">Progresso por Exercício</h3>
          </CardHeader>
          <CardContent>
            {exerciseProgressData.length > 0 ? (
              <ProgressChart
                data={exerciseProgressData}
                type="bar"
                height={300}
                showGrid
              />
            ) : (
              <div className="text-center py-12 text-text-secondary">
                Nenhum exercício com progresso registrado
              </div>
            )}
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-text-primary">Detalhes dos Exercícios</h3>
          </CardHeader>
          <CardContent>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-text-secondary mb-2">Selecione o exercício</label>
              {isMobile ? (
                <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
                  {exercises.map((exercise) => (
                    <Button
                      key={exercise.exerciseId}
                      variant={selectedExercise === exercise.exerciseId.toString() ? 'primary' : 'outline'}
                      size="sm"
                      className="whitespace-nowrap shrink-0"
                      onClick={() => setSelectedExercise(exercise.exerciseId.toString())}
                    >
                      {exercise.exerciseName}
                    </Button>
                  ))}
                </div>
              ) : (
                <select
                  value={selectedExercise}
                  onChange={(e) => setSelectedExercise(e.target.value)}
                  className="w-full md:w-1/2 px-3 py-2 border border-gray-neutral rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {exercises.map((exercise) => (
                    <option key={exercise.exerciseId} value={exercise.exerciseId.toString()}>
                      {exercise.exerciseName}
                    </option>
                  ))}
                </select>
              )}
            </div>

            
            {selectedExerciseData && (
              <div className="space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-text-secondary">Carga Inicial</p>
                    <p className="text-2xl font-bold text-text-primary">{selectedExerciseData.history[selectedExerciseData.history.length - 1]?.maxWeight || 0}kg</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-text-secondary">Carga Atual</p>
                    <p className="text-2xl font-bold text-text-primary">{selectedExerciseData.currentMax || 0}kg</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm text-text-secondary">Diferença</p>
                    <p className="text-2xl font-bold text-green-600">
                      +{((selectedExerciseData.currentMax || 0) - (selectedExerciseData.history[selectedExerciseData.history.length - 1]?.maxWeight || 0)).toFixed(1)}kg
                    </p>
                  </div>
                </div>

                
                <div>
                  <h4 className="text-md font-medium text-text-primary mb-3">Evolução de Carga</h4>
                  <EvolutionChart
                    data={evolutionData.filter(d => d.exerciseName === selectedExerciseData.exerciseName)}
                    height={300}
                  />
                </div>

                
                <div>
                  <h4 className="text-md font-medium text-text-primary mb-3">Registros Recentes</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="text-left text-sm text-text-secondary border-b border-gray-neutral">
                          <th className="pb-3 font-medium">Data</th>
                          <th className="pb-3 font-medium">Carga (kg)</th>
                          <th className="pb-3 font-medium">Séries</th>
                          <th className="pb-3 font-medium">Reps</th>
                          <th className="pb-3 font-medium">Volume</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedExerciseData.history.slice().reverse().map((record) => (
                          <tr key={record.date} className="border-b border-gray-neutral/50">
                            <td className="py-3 text-sm text-text-primary">{new Date(record.date).toLocaleDateString('pt-BR')}</td>
                            <td className="py-3 text-sm text-text-secondary">{record.maxWeight}kg</td>
                            <td className="py-3 text-sm text-text-secondary">{record.sets}</td>
                            <td className="py-3 text-sm text-text-secondary">{Math.round(record.totalReps / record.sets)}/série</td>
                            <td className="py-3 text-sm font-medium text-text-primary">{(record.volume / 1000).toFixed(1)}k kg</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
            {exercises.length === 0 && (
              <div className="text-center py-12 text-text-secondary">
                Nenhum exercício com progresso registrado
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-text-primary">Progresso Semanal Detalhado</h3>
        </CardHeader>
        <CardContent>
          <WeeklyProgressTable weeklyProgress={metrics?.weeklyProgress || []} />
        </CardContent>
      </Card>
    </div>
  );
}

interface WeeklyProgressRow {
  week: string;
  workoutsCompleted: number;
  workoutsPlanned: number;
  volume: number;
  [key: string]: unknown;
}

function WeeklyProgressTable({ weeklyProgress }: { weeklyProgress: WeeklyProgressRow[] }) {
  const [sortBy, setSortBy] = useState<string>('week');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const data: WeeklyProgressRow[] = useMemo(() =>
    weeklyProgress.map(w => ({
      week: w.week.replace('2024-W', 'Semana ').replace('2025-W', 'Semana '),
      workoutsCompleted: w.workoutsCompleted,
      workoutsPlanned: w.workoutsPlanned,
      volume: w.volume,
    }))
  , [weeklyProgress]);

  const sortedData = useMemo(() => {
    return [...data].sort((a, b) => {
      const aVal = a[sortBy] as string | number;
      const bVal = b[sortBy] as string | number;
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortBy, sortOrder]);

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const paginatedData = sortedData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const columns = [
    { key: 'week', header: 'Semana', sortable: true, sortKey: 'week' },
    { key: 'workouts', header: 'Treinos', sortable: true, sortKey: 'workoutsCompleted', render: (row: WeeklyProgressRow) => `${row.workoutsCompleted}/${row.workoutsPlanned}` },
    { key: 'volume', header: 'Volume', sortable: true, sortKey: 'volume', render: (row: WeeklyProgressRow) => `${(row.volume / 1000).toFixed(1)}k kg` },
    { key: 'rate', header: 'Taxa', sortable: true, sortKey: 'workoutsCompleted', render: (row: WeeklyProgressRow) => row.workoutsPlanned > 0 ? `${((row.workoutsCompleted / row.workoutsPlanned) * 100).toFixed(0)}%` : '0%' },
  ];

  const handleSort = (key: string) => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    setSortBy(key);
  };

  return (
    <div>
      <Table
        columns={columns}
        data={paginatedData}
        keyExtractor={(row) => row.week}
        striped
        hoverable
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
      />
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-4"
        />
      )}
    </div>
  );
}