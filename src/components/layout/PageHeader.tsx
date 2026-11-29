'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  breadcrumb?: Array<{ label: string; href?: string }>;
  className?: string;
}

export function PageHeader({ title, description, action, breadcrumb, className }: PageHeaderProps) {
  return (
    <div className={cn('mb-6 sm:mb-8', className)}>
      {breadcrumb && breadcrumb.length > 0 && (
        <nav className="flex items-center gap-2 text-sm mb-4" aria-label="Breadcrumb">
          <ol className="flex items-center gap-2">
            {breadcrumb.map((item, index) => (
              <li key={item.label} className="flex items-center gap-2">
                {index > 0 && (
                  <svg className="w-4 h-4 text-text-secondary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                )}
                {item.href ? (
                  <a href={item.href} className="text-text-secondary hover:text-text-primary transition-colors">
                    {item.label}
                  </a>
                ) : (
                  <span className="text-text-primary font-medium" aria-current="page">
                    {item.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text-primary">{title}</h1>
          {description && <p className="mt-1 text-text-secondary">{description}</p>}
        </div>
        {action && (
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

export interface PageHeaderActionProps {
  primary?: React.ReactNode;
  secondary?: React.ReactNode;
}

export function PageHeaderActions({ primary, secondary }: PageHeaderActionProps) {
  return (
    <div className="flex items-center gap-3">
      {secondary && <Button variant="outline">{secondary}</Button>}
      {primary && <Button>{primary}</Button>}
    </div>
  );
}