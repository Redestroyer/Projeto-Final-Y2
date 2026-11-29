'use client';

import { useState, useEffect } from 'react';

export interface StudentPayment {
  id: number;
  Vencimento: string | Date;
  Valor: number;
  Situacao: string;
  dataPagamento: string | Date | null;
  CPFAluno: string;
  idPlano: number;
  planName: string;
}

export interface PaymentStatus {
  isBlocked: boolean;
  daysOverdue: number;
  nextPayment?: {
    dueDate: string;
    amount: number;
    status: string;
    planName: string;
  };
  overduePayments: StudentPayment[];
  pendingPayments: StudentPayment[];
}

export function usePaymentStatus(): PaymentStatus {
  const [status, setStatus] = useState<PaymentStatus>({
    isBlocked: false,
    daysOverdue: 0,
    overduePayments: [],
    pendingPayments: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPaymentStatus = async () => {
      try {
        setLoading(true);
        

        const res = await fetch('/api/student/payments?type=status', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          const paymentStatus = data.data;

          setStatus({
            isBlocked: paymentStatus.isBlocked,
            daysOverdue: paymentStatus.daysOverdue,
            nextPayment: paymentStatus.nextPayment ? {
              dueDate: paymentStatus.nextPayment.Vencimento,
              amount: paymentStatus.nextPayment.Valor,
              status: paymentStatus.nextPayment.Situacao,
              planName: paymentStatus.nextPayment.planName,
            } : undefined,
            overduePayments: paymentStatus.overduePayments || [],
            pendingPayments: paymentStatus.pendingPayments || [],
          });
        }
      } catch (err) {
        console.error('Failed to fetch payment status:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentStatus();
  }, []);

  return status;
}