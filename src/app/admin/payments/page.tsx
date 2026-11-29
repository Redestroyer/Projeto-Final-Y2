'use client';

import { useState, useEffect, useMemo } from 'react';
import { PageHeader, PageHeaderActions } from '@/components/layout/PageHeader';
import { Table, Pagination } from '@/components/ui/Table';
import type { Column } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { FormInput, FormSelect } from '@/components/forms/FormField';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

interface AdminPayment {
  id: number;
  Vencimento: string | Date;
  Valor: number;
  Situacao: string;
  dataPagamento: string | Date | null;
  CPFAluno: string;
  idPlano: number;
  studentName: string;
  planName: string;
}

type PaymentStatusFilter = 'all' | 'completed' | 'pending' | 'overdue';

export default function AdminPaymentsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<PaymentStatusFilter>('all');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentToRegister, setPaymentToRegister] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'pix' | 'boleto' | 'cash'>('pix');
  const [isRegistering, setIsRegistering] = useState(false);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        

        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (statusFilter !== 'all') params.set('status', statusFilter);
        params.set('page', currentPage.toString());
        params.set('limit', itemsPerPage.toString());

        const res = await fetch(`/api/admin/payments?${params.toString()}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setPayments(data.data || []);
          setTotal(data.pagination?.total || 0);
        } else {
          setError('Erro ao carregar mensalidades');
        }
      } catch (err) {
        console.error('Failed to fetch payments:', err);
        setError('Erro ao carregar mensalidades');
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [search, statusFilter, currentPage]);

  const filteredPayments = useMemo(() => {
    let result = payments.filter((payment) => {
      const matchesSearch = payment.studentName.toLowerCase().includes(search.toLowerCase()) ||
                           payment.planName.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || payment.Situacao === statusFilter;
      return matchesSearch && matchesStatus;
    });
    
    return result.sort((a, b) => new Date(b.Vencimento).getTime() - new Date(a.Vencimento).getTime());
  }, [payments, search, statusFilter]);

  const totalPages = Math.ceil(total / itemsPerPage);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'success' | 'warning' | 'danger' | 'default'> = {
      completed: 'success',
      pending: 'warning',
      overdue: 'danger',
      failed: 'default',
      refunded: 'default',
    };
    const labels: Record<string, string> = {
      completed: 'Paga',
      pending: 'Em aberto',
      overdue: 'Atrasada',
      failed: 'Falhou',
      refunded: 'Reembolsado',
    };
    return (
      <Badge variant={variants[status] || 'default'} dot>
        {labels[status] || status}
      </Badge>
    );
  };

  const handleRegisterPayment = (paymentId: number) => {
    setPaymentToRegister(paymentId);
    setPaymentMethod('pix');
    setPaymentModalOpen(true);
  };

  const confirmRegisterPayment = async () => {
    if (paymentToRegister) {
      setIsRegistering(true);
      try {
        
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };

        const res = await fetch(`/api/admin/payments/${paymentToRegister}`, {
          method: 'PATCH',
          headers,
          credentials: 'include',
          body: JSON.stringify({
            status: 'completed',
            paymentMethod,
            paidAt: new Date().toISOString().split('T')[0],
          }),
        });

        if (res.ok) {
          window.location.reload();
        } else {
          toast({ type: 'error', title: 'Erro', message: 'Erro ao registrar pagamento' });
        }
      } catch (err) {
        console.error('Failed to register payment:', err);
        toast({ type: 'error', title: 'Erro', message: 'Erro ao registrar pagamento' });
      } finally {
        setIsRegistering(false);
      }
    }
    setPaymentModalOpen(false);
    setPaymentToRegister(null);
  };

  const handleGenerateInstallments = async () => {
    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      const res = await fetch('/api/admin/payments/generate', {
        method: 'POST',
        headers,
        credentials: 'include',
      });

      if (res.ok) {
        window.location.reload();
      } else {
        toast({ type: 'error', title: 'Erro', message: 'Erro ao gerar mensalidades' });
      }
    } catch (err) {
      console.error('Failed to generate installments:', err);
      toast({ type: 'error', title: 'Erro', message: 'Erro ao gerar mensalidades' });
    }
  };

  const columns: Column<AdminPayment>[] = [
    { key: 'id', header: 'ID', className: 'font-mono text-xs' },
    {
      key: 'studentName',
      header: 'Aluno',
      render: (row) => (
        <Link href={`/admin/students/${row.CPFAluno}`} className="font-medium text-text-primary hover:text-orange-600">
          {row.studentName}
        </Link>
      )
    },
    { key: 'Vencimento', header: 'Vencimento', render: (row) => new Date(row.Vencimento).toLocaleDateString('pt-BR') },
    {
      key: 'Valor',
      header: 'Valor',
      render: (row) => formatCurrency(row.Valor),
      className: 'font-medium'
    },
    {
      key: 'Situacao',
      header: 'Situação',
      render: (row) => getStatusBadge(row.Situacao)
    },
    {
      key: 'actions',
      header: 'Registrar pagamento',
      className: 'text-right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          {row.Situacao === 'pending' || row.Situacao === 'overdue' ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleRegisterPayment(row.id)}
            >
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Registrar
            </Button>
          ) : (
            <Badge variant="default" dot>Finalizado</Badge>
          )}
        </div>
      )
    },
  ];

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Mensalidades"
          description="Gerencie e visualize todos os pagamentos"
          action={
            <PageHeaderActions
              primary={
                <Button variant="outline" onClick={handleGenerateInstallments}>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Gerar mensalidades
                </Button>
              }
            />
          }
        />
        <div className="min-h-[400px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader
          title="Mensalidades"
          description="Gerencie e visualize todos os pagamentos"
          action={
            <PageHeaderActions
              primary={
                <Button variant="outline" onClick={handleGenerateInstallments}>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Gerar mensalidades
                </Button>
              }
            />
          }
        />
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Mensalidades"
        description="Gerencie e visualize todos os pagamentos"
        action={
          <PageHeaderActions
            primary={
              <Button variant="outline" onClick={handleGenerateInstallments}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Gerar mensalidades
              </Button>
            }
          />
        }
      />

      
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <FormInput
            label="Buscar"
            name="search"
            type="text"
            placeholder="Buscar por aluno ou plano..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            leftIcon={
              <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            }
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'completed', 'pending', 'overdue'] as PaymentStatusFilter[]).map((filter) => (
            <Button
              key={filter}
              variant={statusFilter === filter ? 'primary' : 'outline'}
              size="sm"
              onClick={() => {
                setStatusFilter(filter);
                setCurrentPage(1);
              }}
            >
              {filter === 'all' && 'Todas'}
              {filter === 'completed' && 'Paga'}
              {filter === 'pending' && 'Em aberto'}
              {filter === 'overdue' && 'Atrasada'}
            </Button>
          ))}
        </div>
      </div>

      <Table
        columns={columns}
        data={filteredPayments}
        keyExtractor={(row) => row.id.toString()}
        striped
        hoverable
        emptyMessage={search || statusFilter !== 'all' ? 'Nenhum pagamento encontrado' : 'Nenhum pagamento cadastrado'}
      />

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-6"
        />
      )}

      
      <Modal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="Registrar pagamento"
        size="sm"
      >
        {paymentToRegister && (
          <>
            <p className="text-text-secondary mb-4">
              Registrando pagamento para <strong>{payments.find(p => p.id === paymentToRegister)?.studentName}</strong>
              no valor de <strong>{payments.find(p => p.id === paymentToRegister)?.Valor ? formatCurrency(payments.find(p => p.id === paymentToRegister)!.Valor) : ''}</strong>
            </p>
            <FormSelect
              label="Método de pagamento"
              name="paymentMethod"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as 'credit_card' | 'pix' | 'boleto' | 'cash')}
              options={[
                { value: 'credit_card', label: 'Cartão de Crédito' },
                { value: 'pix', label: 'PIX' },
                { value: 'boleto', label: 'Boleto' },
                { value: 'cash', label: 'Dinheiro' },
              ]}
              placeholder="Selecione o método"
            />
            <div slot="footer" className="flex w-full justify-end gap-3">
              <Button variant="ghost" onClick={() => setPaymentModalOpen(false)} disabled={isRegistering}>
                Cancelar
              </Button>
              <Button variant="primary" onClick={confirmRegisterPayment} isLoading={isRegistering}>
                Confirmar pagamento
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}