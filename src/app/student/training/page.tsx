'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { useMobile } from '@/hooks/useMobile';

interface TrainingSession {
  id: number;
  data: string;
  completo: boolean;
  id_ficha: number;
  exercises?: Array<{
    id_exercicio: number;
    exerciseName: string;
  }>;
  workoutSheetName: string;
  status: 'completed' | 'in_progress' | 'pending';
}

const trainingStatusLabels: Record<string, string> = {
  completed: 'Concluído',
  in_progress: 'Em andamento',
  pending: 'Pendente',
};

export default function StudentTrainingPage() {
  const isMobile = useMobile('lg');
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 10;

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        

        const res = await fetch(`/api/student/training?page=${page}&limit=${limit}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setSessions(data.data || []);
          setTotal(data.pagination?.total || 0);
        } else {
          setError('Erro ao carregar treinos');
        }
      } catch (err) {
        console.error('Failed to fetch training sessions:', err);
        setError('Erro ao carregar treinos');
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [page]);

  const getSessionStatus = (session: TrainingSession): 'completed' | 'in_progress' | 'pending' => {
    if (session.completo) return 'completed';
    
    const today = new Date().toISOString().split('T')[0];
    if (session.data === today) return 'in_progress';
    return 'pending';
  };

  if (loading) {
    return (
      <div className={isMobile ? 'pb-24' : ''}>
        <div className="min-h-[300px] flex items-center justify-center">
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
        title="Histórico de Treinos"
        description="Visualize seu histórico de sessões de treino"
        action={
          <Button asChild>
            <Link href="/student/training/start">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Novo Treino
            </Link>
          </Button>
        }
      />

      {sessions.length > 0 ? (
        <div className="space-y-4">
          {sessions.map((session) => {
            const status = getSessionStatus(session);
            return (
              <Card key={session.id} className={isMobile ? 'overflow-hidden' : ''}>
                <CardContent className="py-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                        <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="font-semibold text-text-primary">{session.workoutSheetName || `Ficha #${session.id_ficha}`}</h3>
                        <p className="text-sm text-text-secondary">
                          {formatDate(session.data)} • {session.exercises?.length || 0} exercícios
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={
                        (status === 'completed' ? 'text-green-600 bg-green-50' :
                        status === 'in_progress' ? 'text-orange-600 bg-orange-50' :
                        'text-gray-600 bg-gray-50') + ' px-3 py-1 text-sm rounded-full'
                      }>
                        {trainingStatusLabels[status]}
                      </span>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/student/training/${session.id}`}>
                          {isMobile ? 'Ver' : 'Ver detalhes'}
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <h3 className="text-lg font-semibold text-text-primary mb-2">Nenhum treino registrado</h3>
            <p className="text-text-secondary mb-6">Inicie seu primeiro treino para ver o histórico aqui.</p>
            <Button asChild>
              <Link href="/student/training/start">Iniciar Treino</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      
      {total > limit && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Anterior
          </Button>
          <span className="text-sm text-text-secondary">
            Página {page} de {Math.ceil(total / limit)}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.min(Math.ceil(total / limit), p + 1))}
            disabled={page === Math.ceil(total / limit)}
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  );
}