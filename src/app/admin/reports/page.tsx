'use client';

import { useState, useEffect, useMemo } from 'react';
import { PageHeader, PageHeaderActions } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';
import { ProgressChart } from '@/components/charts/ProgressChart';

interface OverduePayment {
  studentName: string;
  daysOverdue: number;
  amount: number;
  planName: string;
}

interface StudentFrequency {
  studentName: string;
  totalWorkouts: number;
  completedWorkouts: number;
  percentage: number;
}

interface ExerciseUsage {
  exerciseName: string;
  usageCount: number;
}

interface AdminStats {
  totalProfessors: number;
  totalStudents: number;
  totalPlans: number;
  totalRevenue: number;
  activeStudents: number;
  pendingPayments: number;
}

export default function AdminReportsPage() {
  const [overdueStudents, setOverdueStudents] = useState<OverduePayment[]>([]);
  const [monthlyFrequency, setMonthlyFrequency] = useState<StudentFrequency[]>([]);
  const [exerciseUsage, setExerciseUsage] = useState<ExerciseUsage[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReportsData = async () => {
      try {
        setLoading(true);
        

        const [paymentsRes, statsRes, reportsRes] = await Promise.all([
          fetch('/api/admin/payments?status=overdue&limit=100', { credentials: 'include' }),
          fetch('/api/admin/stats', { credentials: 'include' }),
          fetch('/api/admin/reports', { credentials: 'include' }),
        ]);

        if (paymentsRes.ok) {
          const data = await paymentsRes.json();
          const today = new Date();
          const overdue = (data.data || [])
            .filter((p: any) => p.Situacao === 'overdue')
            .map((p: any) => {
              const dueDate = new Date(p.Vencimento);
              const diffTime = today.getTime() - dueDate.getTime();
              const daysOverdue = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              return {
                studentName: p.studentName,
                daysOverdue,
                amount: p.Valor,
                planName: p.planName,
              };
            })
            .sort((a: OverduePayment, b: OverduePayment) => b.daysOverdue - a.daysOverdue);
          setOverdueStudents(overdue);
        }

        if (statsRes.ok) {
          const data = await statsRes.json();
          setStats(data.data);
        }

        if (reportsRes.ok) {
          const data = await reportsRes.json();
          setMonthlyFrequency(data.data.frequency || []);
          setExerciseUsage(data.data.exercises || []);
        }
      } catch (err) {
        console.error('Failed to fetch reports:', err);
        setError('Erro ao carregar relatórios');
      } finally {
        setLoading(false);
      }
    };

    fetchReportsData();
  }, []);

  const totalOverdueAmount = useMemo(() =>
    overdueStudents.reduce((sum, s) => sum + s.amount, 0), [overdueStudents]);

  const avgFrequency = useMemo(() =>
    monthlyFrequency.length > 0
      ? Math.round(monthlyFrequency.reduce((sum, s) => sum + s.percentage, 0) / monthlyFrequency.length)
      : 0, [monthlyFrequency]);

  const topExercise = useMemo(() => exerciseUsage[0]?.exerciseName || 'N/A', [exerciseUsage]);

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
        title="Relatórios"
        description="Análise de desempenho e métricas da academia"
        action={
          <PageHeaderActions
            primary={
              <Button variant="outline">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Exportar
              </Button>
            }
          />
        }
      />

      
      <Card className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-text-primary">Alunos com mensalidade atrasada</h3>
          <Button variant="ghost" size="sm" asChild>
            <a href="/admin/payments?filter=overdue">Ver todos</a>
          </Button>
        </div>
        {overdueStudents.length === 0 ? (
          <div className="text-center py-8 text-text-secondary">
            <svg className="w-12 h-12 mx-auto mb-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p>Nenhum aluno com mensalidade atrasada</p>
          </div>
        ) : (
          <div className="space-y-3">
            {overdueStudents.map((student, index) => (
              <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-red-50 border border-red-100">
                <div>
                  <p className="font-medium text-text-primary">{student.studentName}</p>
                  <p className="text-sm text-text-secondary">{student.planName} • {formatCurrency(student.amount)}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-red-600">{student.daysOverdue}</p>
                  <p className="text-xs text-red-600">dias em atraso</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">Frequência no mês</h3>
          </div>
          {monthlyFrequency.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <p>Dados de frequência não disponíveis (requer API de treinos)</p>
            </div>
          ) : (
            <div className="space-y-4">
              {monthlyFrequency.map((student, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-text-secondary w-8 text-center">{index + 1}</span>
                      <span className="font-medium text-text-primary">{student.studentName}</span>
                    </div>
                    <span className="text-sm font-medium text-text-primary">{student.completedWorkouts}/{student.totalWorkouts}</span>
                  </div>
                  <div className="w-full bg-gray-neutral rounded-full h-2">
                    <div
                      className="bg-orange-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${student.percentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-text-secondary text-right mt-0.5">{student.percentage}% de conclusão</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-text-primary">Exercícios mais utilizados</h3>
          </div>
          {exerciseUsage.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <p>Dados de exercícios não disponíveis (requer API de exercícios)</p>
            </div>
          ) : (
            <div className="space-y-3">
              {exerciseUsage.map((exercise, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-light transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-text-secondary w-8 text-center bg-orange-100 text-orange-700 rounded-full px-2 py-1">
                      {index + 1}
                    </span>
                    <span className="font-medium text-text-primary">{exercise.exerciseName}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-orange-600">{exercise.usageCount}</span>
                    <span className="text-sm text-text-secondary">fichas</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-secondary">Total em atraso</p>
              <p className="text-2xl font-bold text-text-primary mt-1">
                {formatCurrency(totalOverdueAmount)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2-1.343-2-3-2zm0 2c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 13l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-secondary">Média de frequência</p>
              <p className="text-2xl font-bold text-text-primary mt-1">
                {avgFrequency}%
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-secondary">Exercício top</p>
              <p className="text-2xl font-bold text-text-primary mt-1">
                {topExercise}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.19 8.688a4.501 4.501 0 011.242 7.244l-4.5 4.5a4.501 4.501 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.501 4.501 0 00-6.364-6.364l-4.5 4.5a4.501 4.501 0 001.242 7.244" />
              </svg>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}