'use client';

import { useState, useEffect, useMemo } from 'react';
import { PageHeader, PageHeaderActions } from '@/components/layout/PageHeader';
import { Table, Pagination } from '@/components/ui/Table';
import type { Column } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { FormInput } from '@/components/forms/FormField';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/Toast';

interface AdminStudent {
  CPF: string;
  Nome: string;
  Email: string;
  Telefone: string | null;
  dataNasc: string | Date;
  Sexo: string;
  Senha: string;
  Ativo: boolean;
  CPFProfessor: string | null;
  idPlano: number;
  professorName: string | null;
  planName: string | null;
  workoutSheetsCount: number;
}

export default function AdminStudentsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<string | null>(null);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [studentToToggle, setStudentToToggle] = useState<string | null>(null);
  const [students, setStudents] = useState<AdminStudent[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        

        const params = new URLSearchParams();
        if (search) params.set('search', search);
        params.set('page', currentPage.toString());
        params.set('limit', itemsPerPage.toString());

        const res = await fetch(`/api/admin/students?${params.toString()}`, { credentials: 'include' });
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
  }, [search, currentPage]);

  const filteredStudents = useMemo(() => {
    if (!search) return students;
    const term = search.toLowerCase();
    return students.filter(s =>
      s.Nome.toLowerCase().includes(term) ||
      s.Email.toLowerCase().includes(term) ||
      s.CPF.includes(search.replace(/\D/g, ''))
    );
  }, [students, search]);

  const totalPages = Math.ceil(total / itemsPerPage);

  const handleDelete = (cpf: string) => {
    setStudentToDelete(cpf);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (studentToDelete) {
      try {
        

        const res = await fetch(`/api/admin/students/${studentToDelete}`, {
          method: 'DELETE',
          credentials: 'include',
        });

        if (res.ok) {
          window.location.reload();
        } else {
          toast({ type: 'error', title: 'Erro', message: 'Erro ao excluir aluno' });
        }
      } catch (err) {
        console.error('Failed to delete student:', err);
        toast({ type: 'error', title: 'Erro', message: 'Erro ao excluir aluno' });
      }
    }
    setDeleteModalOpen(false);
    setStudentToDelete(null);
  };

  const handleToggleStatus = (student: AdminStudent) => {
    setStudentToToggle(student.CPF);
    setStatusModalOpen(true);
  };

  const confirmToggleStatus = async () => {
    if (studentToToggle && students.length > 0) {
      const student = students.find(s => s.CPF === studentToToggle);
      if (student) {
        try {
          
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };

          const res = await fetch(`/api/admin/students/${studentToToggle}`, {
            method: 'PATCH',
            headers,
            credentials: 'include',
            body: JSON.stringify({ isActive: !student.Ativo }),
          });

          if (res.ok) {
            window.location.reload();
          } else {
            toast({ type: 'error', title: 'Erro', message: 'Erro ao alterar status' });
          }
        } catch (err) {
          console.error('Failed to toggle status:', err);
          toast({ type: 'error', title: 'Erro', message: 'Erro ao alterar status' });
        }
      }
    }
    setStatusModalOpen(false);
    setStudentToToggle(null);
  };

  const columns: Column<AdminStudent>[] = [
    { key: 'CPF', header: 'CPF', className: 'font-mono text-xs' },
    {
      key: 'Nome',
      header: 'Nome',
      render: (row) => (
        <Link href={`/admin/students/${row.CPF}`} className="font-medium text-text-primary hover:text-orange-600">
          {row.Nome}
        </Link>
      )
    },
    { key: 'Email', header: 'E-mail' },
    {
      key: 'planName',
      header: 'Plano',
      render: (row) => row.planName || '—'
    },
    {
      key: 'professorName',
      header: 'Professor',
      render: (row) => row.professorName || '—'
    },
    {
      key: 'Ativo',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.Ativo ? 'success' : 'default'} dot>
          {row.Ativo ? 'Ativo' : 'Inativo'}
        </Badge>
      )
    },
    {
      key: 'actions',
      header: 'Ações',
      className: 'text-right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/admin/students/${row.CPF}/edit`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:bg-red-50"
            onClick={() => handleToggleStatus(row)}
          >
            {row.Ativo ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:bg-red-50"
            onClick={() => handleDelete(row.CPF)}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </Button>
        </div>
      )
    },
  ];

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Alunos"
          description="Gerencie os alunos da academia"
          action={
            <PageHeaderActions
              secondary={<Button variant="outline">Importar</Button>}
              primary={
                <Button asChild>
                  <Link href="/admin/students/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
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
          title="Alunos"
          description="Gerencie os alunos da academia"
          action={
            <PageHeaderActions
              secondary={<Button variant="outline">Importar</Button>}
              primary={
                <Button asChild>
                  <Link href="/admin/students/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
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
        title="Alunos"
        description="Gerencie os alunos da academia"
        action={
          <PageHeaderActions
            secondary={<Button variant="outline">Importar</Button>}
            primary={
              <Button asChild>
                <Link href="/admin/students/new">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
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
          label="Buscar"
          name="search"
          type="text"
          placeholder="Buscar por nome, e-mail ou CPF..."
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
          className="max-w-md"
        />
      </div>

      <Table
        columns={columns}
        data={students}
        keyExtractor={(row) => row.CPF}
        striped
        hoverable
        emptyMessage={search ? 'Nenhum aluno encontrado' : 'Nenhum aluno cadastrado'}
      />

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-6"
        />
      )}

      
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir aluno"
        message="Tem certeza que deseja excluir este aluno? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
      />

      
      <ConfirmModal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        onConfirm={confirmToggleStatus}
        title={studentToToggle
          ? students.find(s => s.CPF === studentToToggle)?.Ativo
            ? 'Desativar aluno'
            : 'Ativar aluno'
          : ''}
        message={studentToToggle
          ? (students.find(s => s.CPF === studentToToggle)?.Ativo
            ? 'Tem certeza que deseja desativar este aluno? Ele não poderá acessar o sistema.'
            : 'Tem certeza que deseja ativar este aluno? Ele poderá acessar o sistema novamente.')
          : ''}
        confirmText={studentToToggle
          ? (students.find(s => s.CPF === studentToToggle)?.Ativo ? 'Desativar' : 'Ativar')
          : ''}
        cancelText="Cancelar"
        variant={studentToToggle && students.find(s => s.CPF === studentToToggle)?.Ativo ? 'danger' : 'primary'}
      />
    </div>
  );
}