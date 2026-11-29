'use client';

import { useState, useEffect } from 'react';
import { PageHeader, PageHeaderActions } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';

interface AdminStats {
  totalProfessors: number;
  totalStudents: number;
  totalPlans: number;
  totalRevenue: number;
  activeStudents: number;
  pendingPayments: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        

        const res = await fetch('/api/admin/stats', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setStats(data.data);
        } else {
          setError('Erro ao carregar estatísticas');
        }
      } catch (err) {
        console.error('Failed to fetch admin stats:', err);
        setError('Erro ao carregar estatísticas');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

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
      title: 'Alunos ativos',
      value: stats?.activeStudents || 0,
      change: `${(stats?.totalStudents || 0) - (stats?.activeStudents || 0)} inativos`,
      changeType: 'neutral' as const,
    },
    {
      title: 'Professores ativos',
      value: stats?.totalProfessors || 0,
      change: '—',
      changeType: 'neutral' as const,
    },
    {
      title: 'Planos ativos',
      value: stats?.totalPlans || 0,
      change: '—',
      changeType: 'neutral' as const,
    },
    {
      title: 'Receita total',
      value: formatCurrency(stats?.totalRevenue || 0),
      change: 'Mensalidades pagas',
      changeType: 'positive' as const,
    },
    {
      title: 'Mensalidades pendentes',
      value: stats?.pendingPayments || 0,
      change: 'Aguardando pagamento',
      changeType: 'negative' as const,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Painel do administrador"
        description="Gerencie professores, planos e mensalidades"
        action={
          <PageHeaderActions
            secondary={
              <Button variant="outline" asChild>
                <Link href="/admin/professors/new">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Novo professor
                </Link>
              </Button>
            }
            primary={
              <Button asChild>
                <Link href="/admin/plans/new">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Novo plano
                </Link>
              </Button>
            }
          />
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
        {statsData.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Ações Rápidas</h3>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" asChild className="h-auto py-3">
              <Link href="/admin/professors/new">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                Novo Professor
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-auto py-3">
              <Link href="/admin/students/new">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Novo Aluno
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-auto py-3">
              <Link href="/admin/plans/new">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Novo Plano
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-auto py-3">
              <Link href="/admin/payments">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Ver Mensalidades
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-auto py-3">
              <Link href="/admin/reports">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Relatórios
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-auto py-3">
              <Link href="/admin/workout-sheets">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                Fichas de Treino
              </Link>
            </Button>
          </div>
        </div>

        
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Status do Sistema</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-100">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="font-medium text-text-primary">Banco de Dados</span>
              </div>
              <span className="text-sm text-green-700">Conectado</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-100">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="font-medium text-text-primary">API de Autenticação</span>
              </div>
              <span className="text-sm text-green-700">Operacional</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-100">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="font-medium text-text-primary">Cache</span>
              </div>
              <span className="text-sm text-green-700">Ativo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}