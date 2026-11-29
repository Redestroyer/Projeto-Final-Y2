'use client';

import { cn } from '@/lib/utils';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  dot?: boolean;
}

const variantStyles = {
  default: 'bg-navy text-white',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
  outline: 'border-2 border-navy text-navy bg-transparent',
};

const sizeStyles = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
  lg: 'px-3 py-1.5 text-base',
};

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className,
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium rounded-full',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full',
            variant === 'success' && 'bg-green-500',
            variant === 'warning' && 'bg-yellow-500',
            variant === 'danger' && 'bg-red-500',
            variant === 'info' && 'bg-blue-500',
            variant === 'default' && 'bg-white',
            variant === 'outline' && 'bg-navy',
          )}
        />
      )}
      {children}
    </span>
  );
}

export interface StatusBadgeProps {
  status: string;
  label?: string;
}

const statusConfig: Record<string, { variant: BadgeProps['variant']; dot: boolean; label: string }> = {
  active: { variant: 'success', dot: true, label: 'Ativo' },
  inactive: { variant: 'default', dot: true, label: 'Inativo' },
  pending: { variant: 'warning', dot: true, label: 'Pendente' },
  completed: { variant: 'success', dot: false, label: 'Concluído' },
  failed: { variant: 'danger', dot: false, label: 'Falhou' },
  overdue: { variant: 'danger', dot: false, label: 'Atrasado' },
  cancelled: { variant: 'outline', dot: false, label: 'Cancelado' },
  draft: { variant: 'outline', dot: false, label: 'Rascunho' },
  in_progress: { variant: 'info', dot: true, label: 'Em Andamento' },
  skipped: { variant: 'default', dot: false, label: 'Pulado' },
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const config = statusConfig[status] || { variant: 'default', dot: false, label: status };
  return <Badge variant={config.variant} dot={config.dot}>{label || config.label}</Badge>;
}