'use client';

import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Plan } from '@/types/admin';

export interface PlanCardProps {
  plan: Plan;
  variant?: 'default' | 'featured' | 'compact';
  onSelect?: (plan: Plan) => void;
  selected?: boolean;
  className?: string;
}

export function PlanCard({ plan, variant = 'default', onSelect, selected = false, className }: PlanCardProps) {
  const isFeatured = variant === 'featured';
  const isCompact = variant === 'compact';

  if (isCompact) {
    return (
      <div
        className={cn(
          'relative p-4 rounded-xl border transition-all',
          selected
            ? 'border-2 border-orange-500 bg-orange-50'
            : 'border-gray-neutral hover:border-orange-300',
          className
        )}
        onClick={() => onSelect?.(plan)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onSelect?.(plan)}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-text-primary">{plan.name}</h3>
            <p className="text-sm text-text-secondary mt-1">{formatCurrency(plan.price)}/mês</p>
          </div>
          {selected && (
            <svg className="w-5 h-5 text-orange-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          {plan.features.slice(0, 3).map((feature, index) => (
            <span key={index} className="text-xs text-text-secondary bg-gray-light px-2 py-0.5 rounded">
              {feature}
            </span>
          ))}
          {plan.features.length > 3 && (
            <span className="text-xs text-text-secondary bg-gray-light px-2 py-0.5 rounded">
              +{plan.features.length - 3} mais
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative p-6 rounded-2xl border transition-all',
        isFeatured
          ? 'border-2 border-orange-500 bg-orange-50 shadow-lg'
          : selected
          ? 'border-2 border-orange-500 bg-orange-50'
          : 'border-gray-neutral hover:border-orange-300 hover:shadow-md',
        className
      )}
    >
      {isFeatured && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge variant="danger" size="sm">
            Mais Popular
          </Badge>
        </div>
      )}

      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-text-primary">{plan.name}</h3>
        <p className="text-text-secondary mt-1">{plan.description}</p>
      </div>

      <div className="mb-6 text-center">
        <span className="text-4xl font-bold text-text-primary">
          {formatCurrency(plan.price)}
        </span>
        <span className="text-text-secondary">/ {plan.durationMonths} meses</span>
      </div>

      <ul className="space-y-3 mb-6" role="list">
        {plan.features.map((feature, index) => (
          <li key={index} className="flex items-center gap-3 text-text-secondary">
            <svg className="w-5 h-5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span className="text-sm">{feature}</span>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between text-sm text-text-secondary mb-6 p-4 bg-gray-light/50 rounded-lg">
        <span>Até {plan.maxWorkoutSheets} fichas de treino</span>
        <Badge variant={plan.isActive ? 'success' : 'default'} dot>
          {plan.isActive ? 'Ativo' : 'Inativo'}
        </Badge>
      </div>

      <Button
        variant={isFeatured || selected ? 'primary' : 'outline'}
        fullWidth
        onClick={() => onSelect?.(plan)}
        className={cn(selected && 'bg-orange-600 border-orange-600')}
      >
        {selected ? 'Selecionado' : 'Selecionar Plano'}
      </Button>
    </div>
  );
}

export interface PlanGridProps {
  plans: Plan[];
  onSelect?: (plan: Plan) => void;
  selectedPlanId?: string;
  className?: string;
}

export function PlanGrid({ plans, onSelect, selectedPlanId, className }: PlanGridProps) {
  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6', className)}>
      {plans.map((plan) => (
        <PlanCard
          key={plan.id}
          plan={plan}
          variant={plan.id === selectedPlanId ? 'featured' : 'default'}
          selected={plan.id === selectedPlanId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}