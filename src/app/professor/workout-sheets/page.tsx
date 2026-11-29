'use client';

import { useState, useEffect, useMemo } from 'react';
import { PageHeader, PageHeaderActions } from '@/components/layout/PageHeader';
import { Table } from '@/components/ui/Table';
import type { Column } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { FormInput } from '@/components/forms/FormField';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { Pagination } from '@/components/ui/Table';

interface WorkoutSheet {
  id: number;
  Inicio: string;
  validade: string;
  ativa: boolean;
  cpf_professor: string;
  cpf_aluno: string;
  professorName: string;
  studentName: string;
  exercises: Array<{
    id_ficha: number;
    id_exercicio: number;
    series: number;
    repeticoes: string;
    cargaKg: number | null;
    exerciseName: string;
    muscleGroup: string;
    equipment: string;
    order: number;
  }>;
}

interface WorkoutSheetWithDetails extends WorkoutSheet {
  displayId: string;
  validityStatus: 'active' | 'expiring' | 'expired';
  daysRemaining: number;
}

export default function ProfessorWorkoutSheetsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sheets, setSheets] = useState<WorkoutSheet[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchSheets = async () => {
      try {
        setLoading(true);
        

        const params = new URLSearchParams();
        if (searchTerm) params.set('search', searchTerm);
        params.set('page', currentPage.toString());
        params.set('limit', itemsPerPage.toString());

        const res = await fetch(`/api/professor/workout-sheets?${params.toString()}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setSheets(data.data || []);
          setTotal(data.pagination?.total || 0);
        } else {
          setError('Erro ao carregar fichas');
        }
      } catch (err) {
        console.error('Failed to fetch workout sheets:', err);
        setError('Erro ao carregar fichas');
      } finally {
        setLoading(false);
      }
    };

    fetchSheets();
  }, [searchTerm, currentPage]);

  const sheetsWithDetails: WorkoutSheetWithDetails[] = useMemo(() =>
    sheets.map((sheet, index) => {
      const endDate = new Date(sheet.validade || '');
      const today = new Date();
      const diffDays = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      let validityStatus: 'active' | 'expiring' | 'expired' = 'active';
      if (diffDays < 0) validityStatus = 'expired';
      else if (diffDays <= 7) validityStatus = 'expiring';

      return {
        ...sheet,
        displayId: `FT-${String(sheet.id).padStart(3, '0')}`,
        validityStatus,
        daysRemaining: diffDays,
      };
    })
  , [sheets]);

  const totalPages = Math.ceil(total / itemsPerPage);

  const workoutSheetStatusLabels: Record<string, string> = {
    active: 'Ativa',
    draft: 'Rascunho',
    archived: 'Arquivada',
  };

  const columns: Column<WorkoutSheetWithDetails>[] = [
    { key: 'displayId', header: 'ID', render: (row) => <span className="font-mono text-xs text-text-secondary">{row.displayId}</span> },
    { key: 'studentName', header: 'Aluno', render: (row) => (
      <Link href={`/professor/students/${row.cpf_aluno}`} className="font-medium text-text-primary hover:text-orange-600">
        {row.studentName}
      </Link>
    )},
    { key: 'type', header: 'Ficha', render: (row) => (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-orange-100 text-orange-700 font-bold text-sm">
        {row.exercises.length > 0 ? 'A' : '—'}
      </span>
    )},
    { key: 'validade', header: 'Validade', render: (row) => {
      const endDate = new Date(row.validade || '');
      const isExpired = row.validityStatus === 'expired';
      const isExpiring = row.validityStatus === 'expiring';
      return (
        <div>
          <p className={isExpired ? 'text-red-600' : isExpiring ? 'text-yellow-600' : 'text-text-primary'}>
            {formatDate(row.validade || '')}
          </p>
          {row.validade && (
            <p className="text-xs text-text-secondary">
              {isExpired ? `Vencida há ${Math.abs(row.daysRemaining)} dias` :
               isExpiring ? `Vence em ${row.daysRemaining} dias` :
               `${row.daysRemaining} dias restantes`}
            </p>
          )}
        </div>
      );
    }},
    { key: 'status', header: 'Situação', render: (row) => {
      const isExpired = row.validityStatus === 'expired';
      const isExpiring = row.validityStatus === 'expiring';

      if (isExpired) {
        return <Badge variant="danger" dot>Vencida</Badge>;
      }
      if (isExpiring) {
        return <Badge variant="warning" dot>Vencendo</Badge>;
      }
      return (
        <Badge variant={row.ativa ? 'success' : 'default'} dot>
          {workoutSheetStatusLabels[row.ativa ? 'active' : 'draft']}
        </Badge>
      );
    }},
    { key: 'actions', header: 'Ações', render: (row) => (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/professor/workout-sheets/${row.id}`} title="Ver detalhes">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </Link>
        </Button>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/professor/workout-sheets/${row.id}/edit`} title="Editar">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </Link>
        </Button>
      </div>
    )},
  ];

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Fichas de Treino"
          description="Crie e gerencie fichas de treino para seus alunos"
          action={
            <PageHeaderActions
              primary={
                <Button asChild>
                  <Link href="/professor/workout-sheets/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Nova Ficha
                  </Link>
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
          title="Fichas de Treino"
          description="Crie e gerencie fichas de treino para seus alunos"
          action={
            <PageHeaderActions
              primary={
                <Button asChild>
                  <Link href="/professor/workout-sheets/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Nova Ficha
                  </Link>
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
        title="Fichas de Treino"
        description="Crie e gerencie fichas de treino para seus alunos"
        action={
          <PageHeaderActions
            primary={
              <Button asChild>
                <Link href="/professor/workout-sheets/new">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Nova Ficha
                </Link>
              </Button>
            }
          />
        }
      />

      
      <div className="mb-6">
        <FormInput
          label="Buscar fichas"
          name="search"
          placeholder="Nome, aluno, tipo (A/B/C)..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          leftIcon={
            <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          }
          className="max-w-xs"
        />
      </div>

      <Table
        columns={columns}
        data={sheetsWithDetails}
        keyExtractor={(row) => row.id.toString()}
        striped
        hoverable
        emptyMessage="Nenhuma ficha de treino encontrada"
      />

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-6"
        />
      )}
    </div>
  );
}