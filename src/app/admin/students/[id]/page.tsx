'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { formatDate, formatCurrency } from '@/lib/utils';

interface Student {
  CPF: string;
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

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMonths: number;
  dueDay: number;
  billingType: string | null;
}

interface Professor {
  id: string;
  name: string;
  specialty: string;
  email: string;
  studentsCount: number;
  workoutSheetsCount: number;
}

interface WorkoutSheet {
  id: number;
  name: string;
  exercisesCount: number;
  status: string;
  studentId: string;
}

interface Payment {
  id: string;
  planName: string;
  dueDate: string;
  amount: number;
  status: string;
}

const workoutSheetStatusLabels: Record<string, string> = {
  active: 'Ativa',
  draft: 'Rascunho',
  archived: 'Arquivada',
};

const paymentStatusLabels: Record<string, string> = {
  completed: 'Pago',
  pending: 'Pendente',
  overdue: 'Atrasado',
  cancelled: 'Cancelado',
};

export default function StudentDetailPage() {
  const params = useParams();
  const studentId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState<Student | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [professor, setProfessor] = useState<Professor | null>(null);
  const [workoutSheets, setWorkoutSheets] = useState<WorkoutSheet[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        

        const [studentRes, planRes, professorRes, sheetsRes, paymentsRes] = await Promise.all([
          fetch(`/api/admin/students/${studentId}`, { credentials: 'include' }),
          fetch(`/api/admin/students/${studentId}/plan`, { credentials: 'include' }),
          fetch(`/api/admin/students/${studentId}/professor`, { credentials: 'include' }),
          fetch(`/api/admin/workout-sheets?studentId=${studentId}`, { credentials: 'include' }),
          fetch(`/api/admin/payments?studentId=${studentId}`, { credentials: 'include' }),
        ]);

        if (studentRes.ok) {
          const data = await studentRes.json();
          setStudent(data.data);
        } else if (studentRes.status === 404) {
          setError('Aluno não encontrado');
        } else {
          setError('Erro ao carregar aluno');
        }

        if (planRes.ok) {
          const data = await planRes.json();
          setPlan(data.data);
        }

        if (professorRes.ok) {
          const data = await professorRes.json();
          setProfessor(data.data);
        }

        if (sheetsRes.ok) {
          const data = await sheetsRes.json();
          setWorkoutSheets((data.data || []).map((sheet: { id: number; ativa: boolean; validade: string | Date; cpf_aluno: string; exercisesCount: number }) => ({
            id: sheet.id,
            name: `Ficha #${sheet.id}`,
            exercisesCount: sheet.exercisesCount,
            status: sheet.ativa && new Date(sheet.validade) >= new Date() ? 'active' : 'inactive',
            studentId: sheet.cpf_aluno,
          })));
        }

        if (paymentsRes.ok) {
          const data = await paymentsRes.json();
          setPayments((data.data || []).map((payment: { id: number; planName: string; Vencimento: string | Date; Valor: number; Situacao: string }) => ({
            id: String(payment.id),
            planName: payment.planName,
            dueDate: String(payment.Vencimento),
            amount: Number(payment.Valor),
            status: payment.Situacao,
          })));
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

  if (loading) {
    return (
      <div>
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
      <div>
        <PageHeader
          title="Aluno não encontrado"
          description={error}
          action={
            <Button variant="outline" asChild>
              <Link href="/admin/students">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!student) {
    return (
      <div>
        <PageHeader
          title="Aluno não encontrado"
          description="O aluno solicitado não existe"
          action={
            <Button variant="outline" asChild>
              <Link href="/admin/students">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={student.name}
        description={student.email}
        action={
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href={`/admin/students/${studentId}/edit`}>
                Editar
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        <Card className="lg:col-span-1">
          <CardContent className="py-6 text-center">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-3xl font-bold text-blue-600">{student.name.charAt(0)}</span>
            </div>
            <h3 className="text-xl font-semibold text-text-primary">{student.name}</h3>
            <p className="text-text-secondary mt-1">{student.email}</p>
            <Badge variant={student.isActive ? 'success' : 'default'} className="mt-3 inline-block" dot>
              {student.isActive ? 'Ativo' : 'Inativo'}
            </Badge>
            <div className="mt-4 space-y-3 text-left">
              <div className="pt-4 border-t border-gray-neutral">
                <p className="text-sm text-text-secondary">Telefone</p>
                <p className="font-medium text-text-primary">{student.phone || 'Não informado'}</p>
              </div>
              <div className="pt-4 border-t border-gray-neutral">
                <p className="text-sm text-text-secondary">Data de Nascimento</p>
                <p className="font-medium text-text-primary">{student.birthDate ? formatDate(student.birthDate) : 'Não informada'}</p>
              </div>
              <div className="pt-4 border-t border-gray-neutral">
                <p className="text-sm text-text-secondary">Endereço</p>
                <p className="font-medium text-text-primary">{student.address || 'Não informado'}</p>
              </div>
              <div className="pt-4 border-t border-gray-neutral">
                <p className="text-sm text-text-secondary">Contato de Emergência</p>
                <p className="font-medium text-text-primary">{student.emergencyContact || 'Não informado'}</p>
              </div>
              {student.medicalNotes && (
                <div className="pt-4 border-t border-gray-neutral">
                  <p className="text-sm text-text-secondary">Observações Médicas</p>
                  <p className="font-medium text-text-primary">{student.medicalNotes}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        
        <Card className="lg:col-span-2">
          <CardHeader>
            <h3 className="text-lg font-semibold text-text-primary">Plano e Professor</h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-lg bg-orange-50 border border-orange-100">
                <h4 className="font-medium text-orange-700 mb-3">Plano Atual</h4>
                {plan ? (
                  <>
                    <p className="font-semibold text-text-primary">{plan.name}</p>
                    <p className="text-sm text-text-secondary mt-1">{plan.description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-lg font-bold text-orange-600">{formatCurrency(plan.price)}</span>
                      <span className="text-sm text-text-secondary">{plan.durationMonths} meses</span>
                    </div>
                    <div className="mt-3 text-sm text-text-secondary">
                      Vencimento: dia {plan.dueDay} · {plan.billingType === 'monthly' ? 'mensal' : 'pagamento único'}
                    </div>
                  </>
                ) : (
                  <p className="text-text-secondary">Nenhum plano vinculado</p>
                )}
              </div>
              <div className="p-4 rounded-lg bg-blue-50 border border-blue-100">
                <h4 className="font-medium text-blue-700 mb-3">Professor Responsável</h4>
                {professor ? (
                  <>
                    <p className="font-semibold text-text-primary">{professor.name}</p>
                    <p className="text-sm text-text-secondary mt-1">{professor.specialty}</p>
                    <p className="text-sm text-text-secondary mt-1">{professor.email}</p>
                    <div className="mt-3 text-sm text-text-secondary">
                      {professor.studentsCount} alunos • {professor.workoutSheetsCount} fichas
                    </div>
                  </>
                ) : (
                  <p className="text-text-secondary">Nenhum professor vinculado</p>
                )}
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-neutral grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-sm text-text-secondary">Matrícula</p>
                <p className="font-medium text-text-primary">{student.CPF}</p>
              </div>
              <div>
                <p className="text-sm text-text-secondary">Data de nascimento</p>
                <p className="font-medium text-text-primary">{student.birthDate ? formatDate(student.birthDate) : 'Não informada'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-text-primary">Fichas de Treino</h3>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/workout-sheets">Ver todas</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {workoutSheets.length > 0 ? (
              <div className="space-y-3">
                {workoutSheets.map((sheet) => (
                  <Link
                    key={sheet.id}
                    href={`/admin/workout-sheets/${sheet.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-light transition-colors"
                  >
                    <div>
                      <p className="font-medium text-text-primary">{sheet.name}</p>
                      <p className="text-sm text-text-secondary">{sheet.exercisesCount} exercícios</p>
                    </div>
                    <Badge variant={sheet.status === 'active' ? 'success' : 'default'} dot>
                      {workoutSheetStatusLabels[sheet.status] || sheet.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary text-center py-8">Nenhuma ficha atribuída</p>
            )}
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-text-primary">Pagamentos Recentes</h3>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/payments">Ver todos</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {payments.length > 0 ? (
              <div className="space-y-3">
                {payments.slice(0, 5).map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-light transition-colors">
                    <div>
                      <p className="font-medium text-text-primary">{payment.planName}</p>
                      <p className="text-sm text-text-secondary">Venc: {formatDate(payment.dueDate)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-text-primary">{formatCurrency(payment.amount)}</span>
                      <Badge variant={
                        payment.status === 'completed' ? 'success' :
                        payment.status === 'overdue' ? 'danger' : 'warning'
                      }>
                        {paymentStatusLabels[payment.status] || payment.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary text-center py-8">Nenhum pagamento registrado</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
