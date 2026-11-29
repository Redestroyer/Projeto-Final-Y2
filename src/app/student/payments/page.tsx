'use client';

import { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useMobile } from '@/hooks/useMobile';
import { Table, Pagination } from '@/components/ui/Table';
import { useToast } from '@/components/ui/Toast';

interface StudentPayment {
  id: number;
  Vencimento: string;
  Valor: number;
  Situacao: string;
  dataPagamento: string | Date | null;
  CPFAluno: string;
  idPlano: number;
  planName: string;
  [key: string]: unknown;
}

interface PaymentStatus {
  isBlocked: boolean;
  daysOverdue: number;
  nextPayment: StudentPayment | null;
  overduePayments: StudentPayment[];
  pendingPayments: StudentPayment[];
}

export default function StudentPaymentsPage() {
  const isMobile = useMobile('lg');
  const { toast } = useToast();
  const [payments, setPayments] = useState<StudentPayment[]>([]);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        

        const [listRes, statusRes] = await Promise.all([
          fetch('/api/student/payments?type=list', { credentials: 'include' }),
          fetch('/api/student/payments?type=status', { credentials: 'include' }),
        ]);

        if (listRes.ok) {
          const data = await listRes.json();
          setPayments(data.data || []);
        }
        if (statusRes.ok) {
          const data = await statusRes.json();
          setPaymentStatus(data.data);
        }
      } catch (err) {
        console.error('Failed to fetch payments:', err);
        setError('Erro ao carregar pagamentos');
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, []);

  const pendingPayments = paymentStatus?.pendingPayments || [];
  const overduePayments = paymentStatus?.overduePayments || [];
  const nextPayment = paymentStatus?.nextPayment || null;

  const paymentStatusLabels: Record<string, string> = {
    overdue: 'Em atraso',
    pending: 'Pendente',
    completed: 'Pago',
    Atrasado: 'Em atraso',
    Pendente: 'Pendente',
    Pago: 'Pago',
  };

  const getStatusVariant = (status: string): 'success' | 'danger' | 'warning' | 'default' => {
    if (status === 'completed' || status === 'Pago') return 'success';
    if (status === 'overdue' || status === 'Atrasado') return 'danger';
    if (status === 'pending' || status === 'Pendente') return 'warning';
    return 'default';
  };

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
        title="Pagamentos"
        description="Gerencie seus pagamentos e mensalidades"
      />

      
      <Card className="mb-8" padding="lg">
        <CardHeader>
          <h3 className="text-lg font-semibold text-text-primary">Situação Atual</h3>
        </CardHeader>
        <CardContent>
          {nextPayment ? (
            <div className={overduePayments.length > 0 ? 'border-l-4 border-red-500 pl-4' : 'border-l-4 border-orange-500 pl-4'}>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="font-semibold text-text-primary">{nextPayment.planName}</p>
                  <p className="text-sm text-text-secondary">
                    Próximo vencimento: {formatDate(nextPayment.Vencimento)}
                    {overduePayments.length > 0 && (
                      <span className="text-red-600 font-medium ml-2">• EM ATRASO</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-xl text-text-primary">{formatCurrency(nextPayment.Valor)}</span>
                  <Badge variant={getStatusVariant(nextPayment.Situacao)}>
                    {paymentStatusLabels[nextPayment.Situacao] || nextPayment.Situacao}
                  </Badge>
                  {nextPayment.Situacao !== 'completed' && nextPayment.Situacao !== 'Pago' && (
                    <Button size="sm" onClick={() => toast({ type: 'info', title: 'Pagamento online indisponível', message: 'Entre em contato com a recepção da academia para realizar o pagamento.' })}>
                      Pagar Agora
                    </Button>
                  )}
                </div>
              </div>
              {overduePayments.length > 0 && (
                <p className="mt-3 text-sm text-red-600">
                  Sua mensalidade está em atraso. Regularize na recepção para voltar a registrar treinos.
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <svg className="w-16 h-16 mx-auto text-green-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-text-secondary">Todos os pagamentos estão em dia!</p>
            </div>
          )}
        </CardContent>
      </Card>

      
      {(pendingPayments.length > 0 || overduePayments.length > 0) && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Pagamentos Pendentes</h3>
          <div className="space-y-3">
            {[...overduePayments, ...pendingPayments]
              .sort((a, b) => new Date(a.Vencimento).getTime() - new Date(b.Vencimento).getTime())
              .map((payment) => (
                <Card key={payment.id} className={isMobile ? 'overflow-hidden' : ''}>
                  <CardContent className="py-4">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h4 className="font-semibold text-text-primary">{payment.planName}</h4>
                        <p className="text-sm text-text-secondary">
                          Vencimento: {formatDate(payment.Vencimento)}
                          {(payment.Situacao === 'overdue' || payment.Situacao === 'Atrasado') && ' • EM ATRASO'}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-bold text-text-primary text-lg">{formatCurrency(payment.Valor)}</span>
                        <Badge variant={getStatusVariant(payment.Situacao)}>
                          {paymentStatusLabels[payment.Situacao] || payment.Situacao}
                        </Badge>
                        {(payment.Situacao !== 'completed' && payment.Situacao !== 'Pago') && (
                          <Button size="sm" onClick={() => toast({ type: 'info', title: 'Pagamento online indisponível', message: 'Entre em contato com a recepção da academia para realizar o pagamento.' })}>
                            Pagar Agora
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      )}

      
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-text-primary">Histórico de Pagamentos</h3>
        </CardHeader>
        <CardContent>
          <PaymentHistoryTable payments={payments} />
        </CardContent>
      </Card>
    </div>
  );
}

interface PaymentHistoryRow {
  id: number;
  planName: string;
  Vencimento: string;
  dataPagamento: string | Date | null;
  Valor: number;
  Situacao: string;
  [key: string]: unknown;
}

function PaymentHistoryTable({ payments }: { payments: PaymentHistoryRow[] }) {
  const [sortBy, setSortBy] = useState<string>('Vencimento');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const paymentStatusLabels: Record<string, string> = {
    overdue: 'Em atraso',
    pending: 'Pendente',
    completed: 'Pago',
    Atrasado: 'Em atraso',
    Pendente: 'Pendente',
    Pago: 'Pago',
  };

  const getStatusVariant = (status: string): 'success' | 'danger' | 'warning' | 'default' => {
    if (status === 'completed' || status === 'Pago') return 'success';
    if (status === 'overdue' || status === 'Atrasado') return 'danger';
    if (status === 'pending' || status === 'Pendente') return 'warning';
    return 'default';
  };

  const sortedPayments = useMemo(() => {
    return [...payments].sort((a, b) => {
      const aVal = a[sortBy] as string | number;
      const bVal = b[sortBy] as string | number;
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [payments, sortBy, sortOrder]);

  const totalPages = Math.ceil(sortedPayments.length / itemsPerPage);
  const paginatedPayments = sortedPayments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const columns = [
    { key: 'planName', header: 'Plano', sortable: true, sortKey: 'planName' },
    { key: 'Vencimento', header: 'Vencimento', sortable: true, sortKey: 'Vencimento', render: (row: PaymentHistoryRow) => formatDate(row.Vencimento) },
    { key: 'dataPagamento', header: 'Pago em', sortable: true, sortKey: 'dataPagamento', render: (row: PaymentHistoryRow) => row.dataPagamento ? formatDate(row.dataPagamento) : '—' },
    { key: 'Valor', header: 'Valor', sortable: true, sortKey: 'Valor', render: (row: PaymentHistoryRow) => formatCurrency(row.Valor) },
    { key: 'Situacao', header: 'Status', sortable: true, sortKey: 'Situacao', render: (row: PaymentHistoryRow) => (
      <Badge variant={getStatusVariant(row.Situacao)}>
        {paymentStatusLabels[row.Situacao] || row.Situacao}
      </Badge>
    )},
  ];

  const handleSort = (key: string) => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    setSortBy(key);
  };

  return (
    <div>
      <Table
        columns={columns}
        data={paginatedPayments}
        keyExtractor={(row) => row.id.toString()}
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