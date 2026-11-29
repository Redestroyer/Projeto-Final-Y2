'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { paymentStatusLabels } from '@/lib/labels';
import { formatCurrency, formatDate } from '@/lib/utils';

interface BlockedScreenProps {
  daysOverdue: number;
  nextPayment?: {
    dueDate: string;
    amount: number;
    status: string;
    planName: string;
  };
  showButtons?: boolean;
}

export function BlockedScreen({ daysOverdue, nextPayment, showButtons = true }: BlockedScreenProps) {
  return (
    <div className="min-h-screen bg-gray-light flex items-center justify-center p-4">
      <Card className="w-full max-w-md" padding="lg">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-2">Treino Bloqueado</h2>
          <p className="text-text-secondary mb-6">
            Sua mensalidade venceu há <strong>{daysOverdue} dias</strong>.
            Regularize na recepção para voltar a registrar treinos.
          </p>

          {nextPayment && (
            <div className="bg-red-50 border border-red-100 rounded-lg p-4 mb-6 text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-text-secondary">Próximo vencimento</span>
                <Badge variant="danger">{paymentStatusLabels[nextPayment.status]}</Badge>
              </div>
              <p className="font-semibold text-text-primary">{nextPayment.planName}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm text-text-secondary">Vencimento: {formatDate(nextPayment.dueDate)}</span>
                <span className="font-bold text-lg text-text-primary">{formatCurrency(nextPayment.amount)}</span>
              </div>
            </div>
          )}

          {showButtons && (
            <div className="space-y-3">
              <Button variant="secondary" className="w-full" size="lg" asChild>
                <Link href="/student/payments">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  Ver Pagamentos
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/student/workout-sheets">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Ver Minhas Fichas
                </Link>
              </Button>
              <Button variant="ghost" className="w-full" asChild>
                <Link href="/student/progress">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Ver Progresso
                </Link>
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}