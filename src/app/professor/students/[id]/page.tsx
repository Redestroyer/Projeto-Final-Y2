'use client';

import { useEffect, useState, useMemo } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import { EvolutionChart, type EvolutionChartDataPoint } from '@/components/charts/ProgressChart';

interface Student {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  birthDate: string | null;
  address: string | null;
  emergencyContact: string | null;
  medicalNotes: string | null;
  planId: string | null;
  professorId: string | null;
  enrollmentDate: string | null;
  createdAt: string | null;
  isActive: boolean;
}

interface WorkoutSheet {
  id: number;
  name: string;
  type: string;
  exercises: any[];
  frequency: string;
  status: string;
  studentId: string;
}

interface Plan {
  id: string;
  name: string;
  description: string;
}

interface TrainingSession {
  id: string;
  date: string;
  workoutSheetId: number;
  exercises: any[];
  status: string;
}

interface ExerciseProgress {
  exerciseName: string;
  history: any[];
}

interface ProgressMetrics {
  completionRate: number;
  currentStreak: number;
  favoriteMuscleGroup: string;
}

interface RecentWorkout {
  id: string;
  date: string;
  sheetName: string;
  sheetType: string;
  exercisesDone: number;
  status: string;
}

export default function ProfessorStudentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const studentId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState<Student | null>(null);
  const [sheets, setSheets] = useState<WorkoutSheet[]>([]);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [exerciseProgress, setExerciseProgress] = useState<ExerciseProgress[]>([]);
  const [progressMetrics, setProgressMetrics] = useState<ProgressMetrics>({
    completionRate: 0,
    currentStreak: 0,
    favoriteMuscleGroup: '',
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        

        const [studentRes, sheetsRes, planRes, sessionsRes, progressRes, metricsRes] = await Promise.all([
          fetch(`/api/professor/students/${studentId}`, { credentials: 'include' }),
          fetch(`/api/professor/workout-sheets?studentId=${studentId}`, { credentials: 'include' }),
          fetch(`/api/professor/plans/${studentId}`, { credentials: 'include' }),
          fetch(`/api/professor/training-sessions?studentId=${studentId}`, { credentials: 'include' }),
          fetch(`/api/professor/exercise-progress?studentId=${studentId}`, { credentials: 'include' }),
          fetch(`/api/professor/progress-metrics?studentId=${studentId}`, { credentials: 'include' }),
        ]);

        if (studentRes.ok) {
          const data = await studentRes.json();
          setStudent(data.data);
        } else if (studentRes.status === 404) {
          setError('Aluno não encontrado');
        } else {
          setError('Erro ao carregar aluno');
        }

        if (sheetsRes.ok) {
          const data = await sheetsRes.json();
          setSheets((data.data || []).map((sheet: { id: number; ativa: boolean; validade: string | Date; cpf_aluno: string; exercises: unknown[] }) => ({
            id: sheet.id,
            name: `Ficha #${sheet.id}`,
            type: 'A',
            exercises: sheet.exercises || [],
            frequency: '',
            status: sheet.ativa && new Date(sheet.validade) >= new Date() ? 'active' : 'inactive',
            studentId: sheet.cpf_aluno,
          })));
        }

        if (planRes.ok) {
          const data = await planRes.json();
          setPlan(data.data);
        }

        if (sessionsRes.ok) {
          const data = await sessionsRes.json();
          setSessions(data.data || []);
        }

        if (progressRes.ok) {
          const data = await progressRes.json();
          setExerciseProgress(data.data || []);
        }

        if (metricsRes.ok) {
          const data = await metricsRes.json();
          setProgressMetrics(data.data || { completionRate: 0, currentStreak: 0, favoriteMuscleGroup: '' });
        }
      } catch (err) {
        console.error('Failed to fetch student data:', err);
        setError('Erro ao carregar dados do aluno');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId]);

  
  const evolutionData: EvolutionChartDataPoint[] = useMemo(() => {
    const data: EvolutionChartDataPoint[] = [];
    exerciseProgress.forEach(exerciseProgress => {
      exerciseProgress.history.forEach(point => {
        data.push({
          date: point.date,
          exerciseName: exerciseProgress.exerciseName,
          weight: point.maxWeight,
          volume: point.volume,
        });
      });
    });
    return data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [exerciseProgress]);

  
  const recentWorkouts: RecentWorkout[] = useMemo(() => {
    return sessions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10)
      .map(session => {
        const sheet = sheets.find(s => s.id === session.workoutSheetId);
        return {
          id: session.id,
          date: session.date,
          sheetName: sheet?.name || 'Ficha desconhecida',
          sheetType: sheet?.type || 'A',
          exercisesDone: session.exercises.filter(e => e.completedSets.some((s: any) => s.completed)).length,
          status: session.status,
        };
      });
  }, [sessions, sheets]);

  
  const completedWorkouts = sessions.filter(s => s.status === 'completed').length;
  const thisMonth = new Date().getMonth();
  const thisYear = new Date().getFullYear();
  const workoutsThisMonth = sessions.filter(s => {
    const date = new Date(s.date);
    return date.getMonth() === thisMonth && date.getFullYear() === thisYear && s.status === 'completed';
  }).length;
  const lastWorkout = sessions
    .filter(s => s.status === 'completed')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

  if (loading) {
    return (
      <div className="max-w-6xl">
        <PageHeader title="Detalhes do Aluno" description="Carregando..." />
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
      <div className="max-w-6xl">
        <PageHeader
          title="Aluno não encontrado"
          description={error}
          action={
            <Button variant="outline" asChild>
              <Link href="/professor/students">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="max-w-6xl">
        <PageHeader
          title="Aluno não encontrado"
          description="O aluno solicitado não existe"
          action={
            <Button variant="outline" asChild>
              <Link href="/professor/students">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <PageHeader
        title={student.name}
        description={student.email}
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/professor/students">Voltar</Link>
            </Button>
            <Button asChild>
              <Link href={`/professor/workout-sheets/new?studentId=${student.id}`}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Criar ficha
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle subtitle="Informações básicas">Perfil</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center">
                <span className="text-2xl font-bold text-orange-700">{student.name.charAt(0)}</span>
              </div>
              <div>
                <p className="text-lg font-semibold text-text-primary">{student.name}</p>
                <p className="text-text-secondary">{student.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-text-secondary">Plano atual</p>
                <p className="font-medium">{plan?.name || 'Sem plano'}</p>
              </div>
              <div>
                <p className="text-text-secondary">Fichas ativas</p>
                <p className="font-medium">{sheets.filter(s => s.status === 'active').length}</p>
              </div>
              <div>
                <p className="text-text-secondary">Treinos no mês</p>
                <p className="font-medium">{workoutsThisMonth}</p>
              </div>
              <div>
                <p className="text-text-secondary">Último treino</p>
                <p className="font-medium">{lastWorkout ? formatDate(lastWorkout.date) : 'Nunca'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle subtitle="Estatísticas de treino">Resumo</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-light/50 rounded-lg">
              <p className="text-3xl font-bold text-orange-600">{completedWorkouts}</p>
              <p className="text-sm text-text-secondary">Treinos completados</p>
            </div>
            <div className="text-center p-4 bg-gray-light/50 rounded-lg">
              <p className="text-3xl font-bold text-text-primary">{progressMetrics.completionRate}%</p>
              <p className="text-sm text-text-secondary">Taxa de conclusão</p>
            </div>
            <div className="text-center p-4 bg-gray-light/50 rounded-lg">
              <p className="text-3xl font-bold text-text-primary">{progressMetrics.currentStreak}</p>
              <p className="text-sm text-text-secondary">Dias de sequência</p>
            </div>
            <div className="text-center p-4 bg-gray-light/50 rounded-lg">
              <p className="text-3xl font-bold text-text-primary">{progressMetrics.favoriteMuscleGroup || 'N/A'}</p>
              <p className="text-sm text-text-secondary">Grupo favorito</p>
            </div>
          </CardContent>
        </Card>
      </div>

      
      <Card className="mb-8">
        <CardHeader>
          <CardTitle subtitle="Evolução de carga nos exercícios principais">Evolução de Carga</CardTitle>
        </CardHeader>
        <CardContent>
          <EvolutionChart data={evolutionData} height={350} />
        </CardContent>
      </Card>

      
      <Card>
        <CardHeader>
          <CardTitle subtitle="Últimas sessões de treino">Treinos Recentes</CardTitle>
        </CardHeader>
        <CardContent>
          {recentWorkouts.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              Nenhum treino registrado ainda.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-neutral">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Data</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Ficha</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Exercícios feitos</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-neutral">
                  {recentWorkouts.map((workout) => (
                    <tr key={workout.id} className="hover:bg-gray-light/50">
                      <td className="px-4 py-3 text-sm text-text-primary">{formatDate(workout.date)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded bg-orange-100 text-orange-700 text-xs font-bold flex items-center justify-center">{workout.sheetType}</span>
                          <span className="font-medium text-text-primary">{workout.sheetName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-text-primary">{workout.exercisesDone}</td>
                      <td className="px-4 py-3">
                        <Badge variant={
                          workout.status === 'completed' ? 'success' :
                          workout.status === 'in_progress' ? 'info' :
                          workout.status === 'skipped' ? 'default' : 'warning'
                        } dot>
                          {workout.status === 'completed' ? 'Concluído' :
                           workout.status === 'in_progress' ? 'Em andamento' :
                           workout.status === 'skipped' ? 'Pulado' : 'Pendente'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
