'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/ui/Card';
import { ProgressChart } from '@/components/charts/ProgressChart';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { useMobile } from '@/hooks/useMobile';

interface ProfessorStats {
  totalStudents: number;
  activeStudents: number;
  totalWorkoutSheets: number;
  totalExercises: number;
  workoutsToday: number;
  weeklyActivity: Array<{ label: string; value: number }>;
}

interface AttentionStudent {
  id: string;
  studentId: string;
  studentName: string;
  reason: string;
  actionLabel: string;
  actionHref: string;
  severity: 'danger' | 'warning' | 'info';
}

interface ExpiringSheet {
  id: number;
  name: string;
  studentId: string;
  studentName: string;
  type: string;
  startDate: string;
  endDate: string;
  status: string;
  exercisesCount: number;
}

export default function ProfessorDashboardPage() {
  const isMobile = useMobile('lg');
  const [stats, setStats] = useState<ProfessorStats | null>(null);
  const [attentionStudents, setAttentionStudents] = useState<AttentionStudent[]>([]);
  const [expiringSheets, setExpiringSheets] = useState<ExpiringSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        

        const res = await fetch('/api/professor/stats', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setStats(data.data?.stats);
          setAttentionStudents(data.data?.attentionStudents || []);
          setExpiringSheets(data.data?.expiringSheets || []);
        } else {
          setError('Erro ao carregar dashboard');
        }
      } catch (err) {
        console.error('Failed to fetch dashboard:', err);
        setError('Erro ao carregar dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  
  const weeklyActivity = stats?.weeklyActivity || [
    { label: 'Seg', value: 0 },
    { label: 'Ter', value: 0 },
    { label: 'Qua', value: 0 },
    { label: 'Qui', value: 0 },
    { label: 'Sex', value: 0 },
    { label: 'Sáb', value: 0 },
    { label: 'Dom', value: 0 },
  ];

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'danger':
        return <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
      case 'warning':
        return <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
      case 'info':
        return <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
      default:
        return <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
    }
  };

  const expiringIn7Days = expiringSheets.filter(s => {
    const endDate = new Date(s.endDate || '');
    const today = new Date();
    const diffDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= 0 && diffDays <= 7 && s.status === 'active';
  }).length;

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

  const statsData = [
    {
      title: 'Meus alunos',
      value: stats?.activeStudents || 0,
      change: `${stats?.totalStudents || 0} total`,
      changeType: 'positive' as const,
    },
    {
      title: 'Fichas vencendo em 7 dias',
      value: expiringIn7Days,
      change: 'Verificar validades',
      changeType: 'negative' as const,
    },
    {
      title: 'Treinos hoje',
      value: stats?.workoutsToday || 0,
      change: '—',
      changeType: 'neutral' as const,
    },
    {
      title: 'Exercícios cadastrados',
      value: stats?.totalExercises || 0,
      change: '+5 este mês',
      changeType: 'neutral' as const,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard do Professor"
        description="Visão geral dos seus alunos e treinos"
        action={
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href="/professor/workout-sheets/new">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Nova Ficha
              </Link>
            </Button>
            <Button asChild>
              <Link href="/professor/students">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Meus Alunos
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statsData.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-neutral p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Atividade Semanal</h3>
          <ProgressChart
            data={weeklyActivity}
            type="bar"
            height={280}
            showGrid
          />
        </div>

        
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Precisam de atenção
          </h3>
          <div className="space-y-3">
            {attentionStudents.length > 0 ? (
              attentionStudents.map((student) => (
                <Link
                  key={student.id}
                  href={student.actionHref}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-light/50 transition-colors border border-gray-neutral/50"
                >
                  <div className="flex items-center gap-3">
                    {getSeverityIcon(student.severity)}
                    <div>
                      <p className="font-medium text-text-primary">{student.studentName}</p>
                      <p className="text-sm text-text-secondary">{student.reason}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" asChild>
                    <span>{student.actionLabel}</span>
                  </Button>
                </Link>
              ))
            ) : (
              <div className="text-center py-8 text-text-secondary">
                <svg className="w-12 h-12 mx-auto text-green-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>Todos os alunos estão em dia!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">Alunos com Fichas Recentes</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/professor/students">Ver todos</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {expiringSheets.slice(0, 5).map((sheet) => (
              <Link
                key={sheet.id}
                href={`/professor/students/${sheet.studentId}`}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-light transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-blue-700 font-semibold">{sheet.studentName.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-text-primary truncate">{sheet.studentName}</p>
                  <p className="text-sm text-text-secondary truncate">Ficha: {sheet.name}</p>
                </div>
                <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
                  {sheet.exercisesCount} exercícios
                </span>
              </Link>
            ))}
            {expiringSheets.length === 0 && (
              <div className="text-center py-8 text-text-secondary">
                <p>Nenhum aluno com fichas recentes</p>
              </div>
            )}
          </div>
        </div>

        
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
              <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Fichas vencendo em 7 dias
            </h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/professor/workout-sheets">Ver todas</Link>
            </Button>
          </div>
          <div className="space-y-3">
            {expiringSheets
              .filter(s => {
                const endDate = new Date(s.endDate || '');
                const today = new Date();
                const diffDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                return diffDays >= 0 && diffDays <= 7;
              })
              .slice(0, 5)
              .map((sheet) => {
                const endDate = new Date(sheet.endDate || '');
                const today = new Date();
                const diffDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                const isExpired = diffDays < 0;
                const isExpiringSoon = diffDays >= 0 && diffDays <= 3;

                return (
                  <Link
                    key={sheet.id}
                    href={`/professor/workout-sheets/${sheet.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-light/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                        <span className="text-orange-700 font-bold text-lg">{sheet.type}</span>
                      </div>
                      <div>
                        <p className="font-medium text-text-primary">{sheet.name}</p>
                        <p className="text-sm text-text-secondary">{sheet.studentName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={isExpired ? 'danger' : isExpiringSoon ? 'warning' : 'success'} dot>
                        {isExpired ? 'Vencida' : isExpiringSoon ? `Vence em ${diffDays}d` : 'Ativa'}
                      </Badge>
                    </div>
                  </Link>
                );
              })}
            {expiringSheets.filter(s => {
              const endDate = new Date(s.endDate || '');
              const today = new Date();
              const diffDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
              return diffDays >= 0 && diffDays <= 7;
            }).length === 0 && (
              <div className="text-center py-8 text-text-secondary">
                <svg className="w-12 h-12 mx-auto text-green-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>Nenhuma ficha vencendo em 7 dias</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}