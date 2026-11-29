'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/ui/Card';
import { ProgressChart } from '@/components/charts/ProgressChart';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { formatDate, formatCurrency } from '@/lib/utils';
import { useMobile } from '@/hooks/useMobile';
import { PaymentStatusBanner } from '@/components/student/WorkoutBlock';
import { useAuth } from '@/hooks/useAuth';


interface DashboardStats {
  totalWorkouts: number;
  completedWorkouts: number;
  currentStreak: number;
  currentSheet: {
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
      exerciseName: string;
      muscleGroup: string;
    }>;
    completionRate: number;
  } | null;
  upcomingSession: { date: string; sheetName: string } | null;
  paymentStatus: {
    isBlocked: boolean;
    daysOverdue: number;
    nextPayment: {
      id: number;
      Vencimento: string;
      Valor: number;
      Situacao: string;
      planName: string;
    } | null;
    overduePayments: Array<{
      id: number;
      Vencimento: string;
      Valor: number;
      Situacao: string;
      planName: string;
    }>;
    pendingPayments: Array<{
      id: number;
      Vencimento: string;
      Valor: number;
      Situacao: string;
      planName: string;
    }>;
  };
}

interface TrainingSession {
  id: number;
  data: string;
  completo: boolean;
  id_ficha: number;
  exercises?: Array<{
    id_exercicio: number;
    exerciseName: string;
  }>;
  workoutSheetName?: string;
  status?: 'completed' | 'in_progress' | 'pending';
}

interface ProgressMetrics {
  totalWorkouts: number;
  completedWorkouts: number;
  totalVolume: number;
  currentStreak: number;
  longestStreak: number;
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

const trainingStatusLabels: Record<string, string> = {
  completed: 'Concluído',
  in_progress: 'Em andamento',
  pending: 'Pendente',
};

const paymentStatusLabels: Record<string, string> = {
  overdue: 'Em atraso',
  pending: 'Pendente',
  completed: 'Pago',
  Atrasado: 'Em atraso',
  Pendente: 'Pendente',
  Pago: 'Pago',
};

export default function StudentDashboardPage() {
  const isMobile = useMobile('lg');
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentSessions, setRecentSessions] = useState<TrainingSession[]>([]);
  const [progressMetrics, setProgressMetrics] = useState<ProgressMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        

        const [statsRes, sessionsRes, progressRes] = await Promise.all([
          fetch('/api/student/progress?type=overview', { credentials: 'include' }),
          fetch('/api/student/training?limit=3', { credentials: 'include' }),
          fetch('/api/student/progress?type=metrics', { credentials: 'include' }),
        ]);

        
        if (statsRes.status === 401 || statsRes.status === 403) {
          setError('Sessão expirada. Faça login novamente.');
          return;
        }
        if (sessionsRes.status === 401 || sessionsRes.status === 403) {
          setError('Sessão expirada. Faça login novamente.');
          return;
        }
        if (progressRes.status === 401 || progressRes.status === 403) {
          setError('Sessão expirada. Faça login novamente.');
          return;
        }

        if (statsRes.ok) {
          const data = await statsRes.json();
          setStats(data.data);
        }
        if (sessionsRes.ok) {
          const data = await sessionsRes.json();
          setRecentSessions(Array.isArray(data.data) ? data.data : []);
        }
        if (progressRes.ok) {
          const data = await progressRes.json();
          setProgressMetrics(data.data);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError('Erro ao carregar dados do dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (!mounted || loading) {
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

  
  const weeklyProgress = Array.isArray(progressMetrics?.weeklyProgress) ? progressMetrics.weeklyProgress : [];
  const monthlyVolume = Array.isArray(progressMetrics?.monthlyVolume) ? progressMetrics.monthlyVolume : [];

  
  const lastWeek = weeklyProgress[weeklyProgress.length - 1];
  const weeklyWorkouts = lastWeek?.workoutsCompleted || 0;
  const weeklyPlanned = lastWeek?.workoutsPlanned || 0;

  
  const currentMonth = monthlyVolume[0];
  const currentVolume = currentMonth?.volume || 0;

  const activeSheets = stats?.currentSheet ? 1 : 0;

  const statCards = [
    {
      title: 'Treinos esta Semana',
      value: weeklyWorkouts,
      change: `de ${weeklyPlanned} planejados`,
      changeType: 'positive' as const,
    },
    {
      title: 'Streak Atual',
      value: `${stats?.currentStreak || 0} dias`,
      change: `Recorde: ${progressMetrics?.longestStreak || 0} dias`,
      changeType: 'positive' as const,
    },
    {
      title: 'Volume Total',
      value: `${(progressMetrics?.totalVolume || 0) / 1000 >= 1 ? ((progressMetrics?.totalVolume || 0) / 1000).toFixed(1) + 'k' : progressMetrics?.totalVolume || 0} kg`,
      change: `Este mês: ${currentVolume / 1000 >= 1 ? (currentVolume / 1000).toFixed(1) + 'k' : currentVolume} kg`,
      changeType: 'neutral' as const,
    },
    {
      title: 'Fichas Ativas',
      value: activeSheets,
      change: `${activeSheets} ativa${activeSheets !== 1 ? 's' : ''}`,
      changeType: 'neutral' as const,
    },
  ];

  const todaySession = recentSessions[0];
  const recommendedSheet = stats?.currentSheet;

  
  const weeklyProgressData = weeklyProgress.map(w => ({
    label: w.week.replace('2024-W', 'Sem ').replace('2025-W', 'Sem '),
    value: w.workoutsCompleted,
  }));

  const monthlyVolumeData = monthlyVolume.map(m => ({
    label: m.month.replace('2024-', '').replace('2025-', ''),
    value: m.volume / 1000,
  }));

  
  const paymentStatus = stats?.paymentStatus;
  const overduePayments = Array.isArray(paymentStatus?.overduePayments) ? paymentStatus.overduePayments : [];
  const pendingPayments = Array.isArray(paymentStatus?.pendingPayments) ? paymentStatus.pendingPayments : [];
  const nextPayment = [...overduePayments, ...pendingPayments]
    .sort((a, b) => new Date(a.Vencimento).getTime() - new Date(b.Vencimento).getTime())[0];

  
  const hasExercises = recommendedSheet && Array.isArray(recommendedSheet.exercises) && recommendedSheet.exercises.length > 0;
  const exercisesCount = hasExercises ? recommendedSheet.exercises.length : 0;

  
  if (isMobile) {
    return (
      <div className="space-y-4 pb-24">
        
        <div className="px-4 pt-4">
          <p className="text-sm text-text-secondary">Olá,</p>
          <h1 className="text-2xl font-bold text-text-primary">{user?.name || 'Aluno'}</h1>
        </div>

        
        <PaymentStatusBanner />

        
        <div className="px-4">
          <div className="bg-navy rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-orange-300 text-sm font-medium">Treino de hoje</p>
                <h2 className="text-xl font-bold mt-1">
                  {hasExercises ? `Ficha #${recommendedSheet?.id}` : 'Nenhuma ficha ativa'}
                </h2>
              </div>
              {hasExercises && (
                <span className="px-3 py-1 text-sm rounded-full bg-orange-600 text-white">
                  {exercisesCount} exercícios
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-xs text-orange-300 uppercase tracking-wide">Exercícios</p>
                <p className="text-2xl font-bold">{exercisesCount}</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-xs text-orange-300 uppercase tracking-wide">Último treino</p>
                <p className="text-2xl font-bold">{todaySession ? formatDate(todaySession.data) : 'Nunca'}</p>
              </div>
            </div>

            {hasExercises && (
              <Button className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 text-lg" asChild>
                <Link href="/student/training/start">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Iniciar Treino
                </Link>
              </Button>
            )}
          </div>
        </div>

        
        <div className="px-4">
          <h3 className="text-lg font-semibold text-text-primary mb-3">Sua semana</h3>
          <div className="bg-white rounded-xl border border-gray-neutral p-4">
            <ProgressChart
              data={weeklyProgressData}
              type="bar"
              height={180}
              showGrid
            />
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-600"></div>
                <span className="text-sm text-text-secondary">Meta: 3 treinos/semana</span>
              </div>
              <span className="text-sm font-semibold text-text-primary">
                {weeklyWorkouts}/3 concluídos
              </span>
            </div>
          </div>
        </div>

        
        {nextPayment && (
          <div className="px-4">
            <div className={`
              bg-white rounded-xl border p-4
              ${nextPayment.Situacao === 'overdue' || nextPayment.Situacao === 'Atrasado' ? 'border-red-200 bg-red-50' : 'border-orange-200 bg-orange-50'}
            `}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-text-secondary">Próxima mensalidade</span>
                <Badge variant={(nextPayment.Situacao === 'overdue' || nextPayment.Situacao === 'Atrasado') ? 'danger' : 'warning'}>
                  {paymentStatusLabels[nextPayment.Situacao] || nextPayment.Situacao}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-text-primary">{nextPayment.planName}</p>
                  <p className="text-sm text-text-secondary">Vence em {formatDate(nextPayment.Vencimento)}</p>
                </div>
                <span className="font-bold text-xl text-text-primary">{formatCurrency(nextPayment.Valor)}</span>
              </div>
              {(nextPayment.Situacao === 'overdue' || nextPayment.Situacao === 'Atrasado') && (
                <p className="text-sm text-red-600 mt-2">Em atraso. Regularize na recepção.</p>
              )}
            </div>
          </div>
        )}

        
        <div className="px-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-text-primary">Fichas ativas</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/student/workout-sheets">Ver todas</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {hasExercises ? (
              <Link
                href={`/student/training/start?sheet=${recommendedSheet?.id}`}
                className="block bg-white rounded-xl border border-gray-neutral p-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-text-primary">Ficha #{recommendedSheet?.id}</p>
                    <p className="text-sm text-text-secondary">Iniciada em {formatDate(recommendedSheet?.Inicio || '')}</p>
                  </div>
                  <span className="px-3 py-1 text-sm rounded-full bg-orange-100 text-orange-700">
                    {exercisesCount} exercícios
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-4 text-sm text-text-secondary">
                  <span>Progresso: {recommendedSheet?.completionRate}%</span>
                </div>
              </Link>
            ) : (
              <div className="bg-white rounded-xl border border-gray-neutral p-8 text-center">
                <svg className="w-12 h-12 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p className="text-text-secondary">Nenhuma ficha ativa no momento</p>
              </div>
            )}
          </div>
        </div>

        
        <div className="px-4 pt-4">
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2" asChild>
              <Link href="/student/training/start">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="text-sm">Treino</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2" asChild>
              <Link href="/student/workout-sheets">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm">Fichas</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2" asChild>
              <Link href="/student/progress">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span className="text-sm">Evolução</span>
              </Link>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center gap-2" asChild>
              <Link href="/student/payments">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                <span className="text-sm">Pagar</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Acompanhe seu progresso e treinos"
        action={
          hasExercises ? (
            <Button asChild>
              <Link href="/student/training/start">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Iniciar Treino
              </Link>
            </Button>
          ) : null
        }
      />

      
      <PaymentStatusBanner />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-neutral p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Progresso Semanal</h3>
          <ProgressChart
            data={weeklyProgressData}
            type="bar"
            height={280}
            showGrid
          />
        </div>

        
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Ações Rápidas</h3>
          <div className="space-y-3">
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/student/training/start">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span>Iniciar Treino</span>
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/student/workout-sheets">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span>Minhas Fichas</span>
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/student/progress">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>Ver Progresso</span>
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start gap-3" asChild>
              <Link href="/student/payments">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Pagamentos</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">Próximo Treino</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/student/workout-sheets">Ver todas</Link>
            </Button>
          </div>
          {hasExercises && (
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-orange-50 border border-orange-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-text-primary">Ficha #{recommendedSheet?.id}</p>
                    <p className="text-sm text-text-secondary">Iniciada em {formatDate(recommendedSheet?.Inicio || '')}</p>
                  </div>
                  <span className="px-3 py-1 text-sm rounded-full bg-orange-100 text-orange-700">
                    {exercisesCount} exercícios
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-4 text-sm text-text-secondary">
                  <span>Progresso: {recommendedSheet?.completionRate}%</span>
                </div>
              </div>
              <Button className="w-full" asChild>
                <Link href="/student/training/start">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Iniciar Treino
                </Link>
              </Button>
            </div>
          )}
        </div>

        
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">Treinos Recentes</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/student/training">Ver histórico</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {recentSessions.length > 0 ? (
              recentSessions.map((session) => (
                <Link
                  key={session.id}
                  href={`/student/training/${session.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-light transition-colors"
                >
                  <div>
                    <p className="font-medium text-text-primary">{session.workoutSheetName || `Ficha #${session.id_ficha}`}</p>
                    <p className="text-sm text-text-secondary">
                      {formatDate(session.data)} • {Array.isArray(session.exercises) ? session.exercises.length : 0} exercícios
                    </p>
                  </div>
                  <span className={
                    (session.status === 'completed' ? 'text-green-600 bg-green-50' :
                    session.status === 'in_progress' ? 'text-orange-600 bg-orange-50' :
                    'text-gray-600 bg-gray-50') + ' px-2 py-1 text-xs rounded-full'
                  }>
                    {session.status ? trainingStatusLabels[session.status] : (session.completo ? 'Concluído' : 'Pendente')}
                  </span>
                </Link>
              ))
            ) : (
              <div className="text-center py-8 text-text-secondary">
                Nenhum treino recente
              </div>
            )}
          </div>
        </div>
      </div>

      
      <div className="bg-white rounded-xl border border-gray-neutral p-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">Volume Mensal (últimos 3 meses)</h3>
        <ProgressChart
          data={monthlyVolumeData}
          type="area"
          height={250}
          showGrid
        />
      </div>
    </div>
  );
}