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
import { useAuth } from '@/hooks/useAuth';

interface ProfessorStudent {
  CPF: string;
  Nome: string;
  Email: string;
  Telefone: string | null;
  dataNasc: string | Date;
  Sexo: string;
  Ativo: boolean;
  CPFProfessor: string | null;
  idPlano: number;
  planName: string | null;
  workoutSheetsCount: number;
  lastWorkout: string | null;
  workoutsThisMonth: number;
}

export default function ProfessorStudentsPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [students, setStudents] = useState<ProfessorStudent[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 10;
  const professorId = user?.id;

  useEffect(() => {
    const fetchStudents = async () => {
      if (!professorId) {
        setError('Professor não autenticado');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        

        const params = new URLSearchParams();
        if (searchTerm) params.set('search', searchTerm);
        params.set('page', currentPage.toString());
        params.set('limit', itemsPerPage.toString());

        const res = await fetch(`/api/professor/students?${params.toString()}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setStudents(data.data || []);
          setTotal(data.pagination?.total || 0);
        } else {
          setError('Erro ao carregar alunos');
        }
      } catch (err) {
        console.error('Failed to fetch students:', err);
        setError('Erro ao carregar alunos');
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [searchTerm, currentPage, professorId]);

  const filteredStudents = useMemo(() => {
    if (!searchTerm) return students;
    const term = searchTerm.toLowerCase();
    return students.filter(s =>
      s.Nome.toLowerCase().includes(term) ||
      s.Email.toLowerCase().includes(term) ||
      s.planName?.toLowerCase().includes(term)
    );
  }, [students, searchTerm]);

  
  const totalPages = useMemo(() => Math.ceil(filteredStudents.length / itemsPerPage), [filteredStudents.length]);
  const paginatedStudents = useMemo(() =>
    filteredStudents.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage),
    [filteredStudents, currentPage]
  );

  const columns: Column<ProfessorStudent>[] = [
    { key: 'CPF', header: 'CPF', render: (row) => <span className="text-text-secondary font-mono text-xs">{row.CPF}</span> },
    { key: 'Nome', header: 'Aluno', render: (row) => (
      <Link href={`/professor/students/${row.CPF}`} className="font-medium text-text-primary hover:text-orange-600">
        {row.Nome}
      </Link>
    )},
    { key: 'planName', header: 'Plano', render: (row) => row.planName || 'Sem plano' },
    { key: 'workoutSheetsCount', header: 'Fichas ativas', render: (row) => (
      <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">{row.workoutSheetsCount}</span>
    )},
    { key: 'lastWorkout', header: 'Último treino', render: (row) => row.lastWorkout ? formatDate(row.lastWorkout) : 'Nunca' },
    { key: 'workoutsThisMonth', header: 'Treinos no mês', render: (row) => (
      <span className="font-medium text-text-primary">{row.workoutsThisMonth}</span>
    )},
    { key: 'actions', header: 'Ações', render: (row) => (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/professor/students/${row.CPF}`} title="Acompanhar aluno">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </Link>
        </Button>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/professor/workout-sheets/new?studentId=${row.CPF}`} title="Nova ficha">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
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
          title="Meus Alunos"
          description="Gerencie seus alunos e acompanhe o progresso"
          action={
            <PageHeaderActions
              secondary={<Button variant="outline">Importar</Button>}
              primary={
                <Button asChild>
                  <Link href="/professor/students/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                    Novo Aluno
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
          title="Meus Alunos"
          description="Gerencie seus alunos e acompanhe o progresso"
          action={
            <PageHeaderActions
              secondary={<Button variant="outline">Importar</Button>}
              primary={
                <Button asChild>
                  <Link href="/professor/students/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                    Novo Aluno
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
        title="Meus Alunos"
        description="Gerencie seus alunos e acompanhe o progresso"
        action={
          <PageHeaderActions
            secondary={<Button variant="outline">Importar</Button>}
            primary={
              <Button asChild>
                <Link href="/professor/students/new">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  Novo Aluno
                </Link>
              </Button>
            }
          />
        }
      />

      
      <div className="mb-6">
        <FormInput
          label="Buscar alunos"
          name="search"
          placeholder="Nome, email ou plano..."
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
        data={paginatedStudents}
        keyExtractor={(row) => row.CPF}
        striped
        hoverable
        emptyMessage="Nenhum aluno encontrado"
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