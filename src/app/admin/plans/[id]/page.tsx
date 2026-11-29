'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { formatCurrency, formatDate } from '@/lib/utils';

interface Plan {
  id: number;
  name: string;
  description: string;
  price: number;
  durationMonths: number;
  dueDay: number;
  billingType: string | null;
  isActive: boolean;
}

interface Student {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
}

export default function PlanDetailPage() {
  const params = useParams();
  const planId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        

        const [planRes, studentsRes] = await Promise.all([
          fetch(`/api/admin/plans/${planId}`, { credentials: 'include' }),
          fetch(`/api/admin/students?planId=${planId}`, { credentials: 'include' }),
        ]);

        if (planRes.ok) {
          const data = await planRes.json();
          setPlan(data.data);
        } else if (planRes.status === 404) {
          setError('Plano não encontrado');
        } else {
          setError('Erro ao carregar plano');
        }

        if (studentsRes.ok) {
          const data = await studentsRes.json();
          setStudents((data.data || []).map((student: { CPF: string; Nome: string; Email: string; Ativo: boolean }) => ({
            id: student.CPF,
            name: student.Nome,
            email: student.Email,
            isActive: student.Ativo,
          })));
        }
      } catch (err) {
        console.error('Failed to fetch plan data:', err);
        setError('Erro ao carregar dados do plano');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [planId]);

  if (loading) {
    return (
      <div>
        <PageHeader title="Detalhes do Plano" description="Carregando..." />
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
      <div>
        <PageHeader
          title="Plano não encontrado"
          description={error}
          action={
            <Button variant="outline" asChild>
              <Link href="/admin/plans">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!plan) {
    return (
      <div>
        <PageHeader
          title="Plano não encontrado"
          description="O plano solicitado não existe"
          action={
            <Button variant="outline" asChild>
              <Link href="/admin/plans">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={plan.name}
        description={plan.description}
        action={
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href={`/admin/plans/${planId}/edit`}>
                Editar
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        <Card className="lg:col-span-1">
          <CardHeader>
            <h3 className="text-lg font-semibold text-text-primary">Informações do Plano</h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-text-secondary">Preço</p>
              <p className="text-2xl font-bold text-text-primary">{formatCurrency(plan.price)}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary">Duração</p>
              <p className="font-medium text-text-primary">{plan.durationMonths} meses</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary">Vencimento mensal</p>
              <p className="font-medium text-text-primary">Dia {plan.dueDay}</p>
            </div>
            <div>
              <p className="text-sm text-text-secondary">Status</p>
              <Badge variant={plan.isActive ? 'success' : 'default'} dot>
                {plan.isActive ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        
        <Card className="lg:col-span-2">
          <CardHeader>
            <h3 className="text-lg font-semibold text-text-primary">Cobran?a</h3>
          </CardHeader>
          <CardContent>
            <p className="text-text-primary">{plan.billingType === 'monthly' ? 'Mensal' : plan.billingType === 'one_time' ? 'Pagamento ?nico' : 'N?o definido'}</p>
          </CardContent>
        </Card>
      </div>

      
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-text-primary">Alunos neste Plano ({students.length})</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/students">Ver todos</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {students.length > 0 ? (
            <div className="space-y-3">
              {students.map((student) => (
                <Link
                  key={student.id}
                  href={`/admin/students/${student.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-light transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-blue-700 font-semibold text-sm">{student.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-medium text-text-primary">{student.name}</p>
                      <p className="text-sm text-text-secondary">{student.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-text-secondary">CPF: {student.id}</span>
                    <Badge variant={student.isActive ? 'success' : 'default'} dot>
                      {student.isActive ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-text-secondary text-center py-8">Nenhum aluno neste plano</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
