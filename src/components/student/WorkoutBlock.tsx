'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { usePaymentStatus } from '@/hooks/usePaymentStatus';
import { BlockedScreen } from '@/components/student/BlockedScreen';
import { paymentStatusLabels } from '@/lib/labels';
import { formatCurrency, formatDate } from '@/lib/utils';

interface WorkoutBlockProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function WorkoutBlock({ children, fallback }: WorkoutBlockProps) {
  const { isBlocked, daysOverdue, nextPayment } = usePaymentStatus();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
      </div>
    );
  }

  if (isBlocked && daysOverdue > 0) {
    return (
      <BlockedScreen
        daysOverdue={daysOverdue}
        nextPayment={nextPayment}
        showButtons={true}
      />
    );
  }

  
  return <>{children}</>;
}

export function PaymentStatusBanner() {
  const { isBlocked, daysOverdue, nextPayment } = usePaymentStatus();

  if (!nextPayment) return null;

  const isOverdue = nextPayment.status === 'overdue';

  return (
    <Card
      className={cn(
        'mb-6 border-l-4',
        isOverdue ? 'border-red-500 bg-red-50' : 'border-orange-500 bg-orange-50'
      )}
      padding="md"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', isOverdue ? 'bg-red-100' : 'bg-orange-100')}>
            <svg className={cn('w-5 h-5', isOverdue ? 'text-red-600' : 'text-orange-600')} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isOverdue ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              )}
            </svg>
          </div>
          <div>
            <p className="font-semibold text-text-primary">
              {isOverdue ? 'Mensalidade em atraso' : 'Mensalidade pendente'}
            </p>
            <p className="text-sm text-text-secondary">
              {nextPayment.planName} • Vencimento: {formatDate(nextPayment.dueDate)}
              {isOverdue && ` • Há ${daysOverdue} dias`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg text-text-primary">{formatCurrency(nextPayment.amount)}</span>
          <Badge variant={isOverdue ? 'danger' : 'warning'}>
            {paymentStatusLabels[nextPayment.status]}
          </Badge>
        </div>
      </div>
    </Card>
  );
}