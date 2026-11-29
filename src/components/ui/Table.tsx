'use client';

import { forwardRef } from 'react';
import type { TableHTMLAttributes, ThHTMLAttributes, TdHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  width?: string;
  sortable?: boolean;
  sortKey?: string; 
}

export interface TableProps<T> extends TableHTMLAttributes<HTMLTableElement> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  isLoading?: boolean;
  emptyMessage?: string;
  striped?: boolean;
  hoverable?: boolean;
  bordered?: boolean;
  className?: string;
  onRowClick?: (row: T) => void;
  
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: string, order: 'asc' | 'desc') => void;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyMessage = 'Nenhum registro encontrado',
  striped = true,
  hoverable = true,
  bordered = true,
  className,
  onRowClick,
  sortBy,
  sortOrder,
  onSort,
  ...props
}: TableProps<T>) {
  const handleSort = (column: Column<T>) => {
    if (!column.sortable || !onSort) return;
    const key = column.sortKey || column.key;
    if (sortBy === key && sortOrder === 'asc') {
      onSort(key, 'desc');
    } else {
      onSort(key, 'asc');
    }
  };

  const getSortIcon = (column: Column<T>) => {
    if (!column.sortable) return null;
    const key = column.sortKey || column.key;
    if (sortBy !== key) {
      return (
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18M3 12h18" />
        </svg>
      );
    }
    return (
      <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        {sortOrder === 'asc' ? (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        ) : (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        )}
      </svg>
    );
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-white">
      <table className={cn('w-full', className)} {...props}>
        <thead className="bg-gray-light/50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider',
                  column.headerClassName,
                  column.sortable && 'cursor-pointer select-none hover:bg-gray-neutral/50',
                  column.sortable && 'flex items-center gap-1.5'
                )}
                style={{ width: column.width }}
                onClick={() => handleSort(column)}
                aria-sort={column.sortable && sortBy === (column.sortKey || column.key) ? (sortOrder === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <span>{column.header}</span>
                {column.sortable && getSortIcon(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-neutral">
          {isLoading ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-text-secondary">
                <div className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-orange-600" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Carregando...
                </div>
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-text-secondary">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={keyExtractor(row)}
                className={cn(
                  'transition-colors',
                  striped && rowIndex % 2 === 0 && 'bg-gray-light/30',
                  hoverable && 'hover:bg-gray-light/50',
                  onRowClick && 'cursor-pointer',
                  bordered && 'border-b border-gray-neutral/50'
                )}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn('px-4 py-3 text-sm text-text-primary', column.className)}
                  >
                    {column.render ? column.render(row, rowIndex) : String((row as Record<string, unknown>)[column.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ currentPage, totalPages, onPageChange, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const visiblePages = pages.filter(
    (page) =>
      page === 1 ||
      page === totalPages ||
      (page >= currentPage - 1 && page <= currentPage + 1)
  );

  return (
    <nav className={cn('flex items-center justify-center gap-1', className)} aria-label="Pagination">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={cn(
          'min-w-[44px] min-h-[44px] p-2 rounded-lg text-text-secondary hover:text-text-primary',
          'hover:bg-gray-neutral disabled:opacity-50 disabled:cursor-not-allowed',
          'transition-colors flex items-center justify-center'
        )}
        aria-label="Página anterior"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      {visiblePages.map((page, index) => {
        const prevPage = visiblePages[index - 1];
        const showEllipsis = prevPage && page - prevPage > 1;

        return (
          <Fragment key={page}>
            {showEllipsis && (
              <span className="px-2 text-text-secondary flex items-center min-h-[44px]">...</span>
            )}
            <button
              onClick={() => onPageChange(page)}
              className={cn(
                'min-w-[44px] min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center',
                page === currentPage
                  ? 'bg-orange-600 text-white'
                  : 'text-text-secondary hover:text-text-primary hover:bg-gray-neutral'
              )}
              aria-current={page === currentPage ? 'page' : undefined}
              aria-label={`Página ${page}`}
            >
              {page}
            </button>
          </Fragment>
        );
      })}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={cn(
          'min-w-[44px] min-h-[44px] p-2 rounded-lg text-text-secondary hover:text-text-primary',
          'hover:bg-gray-neutral disabled:opacity-50 disabled:cursor-not-allowed',
          'transition-colors flex items-center justify-center'
        )}
        aria-label="Próxima página"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </nav>
  );
}

import { Fragment } from 'react';