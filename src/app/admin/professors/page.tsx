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

interface AdminProfessor {
  CPF: string;
  Nome: string;
  Email: string;
  Telefone: string | null;
  dataNasc: string | Date;
  Sexo: string;
  Senha: string;
  CREF: string;
  Especialidade: string | null;
  Ativo: boolean;
  studentsCount: number;
  workoutSheetsCount: number;
}

export default function AdminProfessorsPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [professorToDelete, setProfessorToDelete] = useState<string | null>(null);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [professorToToggle, setProfessorToToggle] = useState<string | null>(null);
  const [professors, setProfessors] = useState<AdminProfessor[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchProfessors = async () => {
      try {
        setLoading(true);
        

        const params = new URLSearchParams();
        if (search) params.set('search', search);
        params.set('page', currentPage.toString());
        params.set('limit', itemsPerPage.toString());

        const res = await fetch(`/api/admin/professors?${params.toString()}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setProfessors(data.data || []);
          setTotal(data.pagination?.total || 0);
        } else {
          setError('Erro ao carregar professores');
        }
      } catch (err) {
        console.error('Failed to fetch professors:', err);
        setError('Erro ao carregar professores');
      } finally {
        setLoading(false);
      }
    };

    fetchProfessors();
  }, [search, currentPage]);

  const totalPages = Math.ceil(total / itemsPerPage);

  const handleDelete = (cpf: string) => {
    setProfessorToDelete(cpf);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (professorToDelete) {
      try {
        

        const res = await fetch(`/api/admin/professors/${professorToDelete}`, {
          method: 'DELETE',
          credentials: 'include',
        });

        if (res.ok) {
          window.location.reload();
        } else {
          toast({ type: 'error', title: 'Erro', message: 'Erro ao excluir professor' });
        }
      } catch (err) {
        console.error('Failed to delete professor:', err);
        toast({ type: 'error', title: 'Erro', message: 'Erro ao excluir professor' });
      }
    }
    setDeleteModalOpen(false);
    setProfessorToDelete(null);
  };

  const handleToggleStatus = (professor: AdminProfessor) => {
    setProfessorToToggle(professor.CPF);
    setStatusModalOpen(true);
  };

  const confirmToggleStatus = async () => {
    if (professorToToggle && professors.length > 0) {
      const professor = professors.find(p => p.CPF === professorToToggle);
      if (professor) {
        try {
          
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };

          const res = await fetch(`/api/admin/professors/${professorToToggle}`, {
            method: 'PATCH',
            headers,
            credentials: 'include',
            body: JSON.stringify({ isActive: !professor.Ativo }),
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
    setProfessorToToggle(null);
  };

  const columns: Column<AdminProfessor>[] = [
    { key: 'CPF', header: 'CPF', className: 'font-mono text-xs' },
    {
      key: 'Nome',
      header: 'Nome',
      render: (row) => (
        <Link href={`/admin/professors/${row.CPF}`} className="font-medium text-text-primary hover:text-orange-600">
          {row.Nome}
        </Link>
      )
    },
    { key: 'Email', header: 'E-mail' },
    { key: 'Especialidade', header: 'Especialidade', render: (row) => row.Especialidade || '—' },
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
            <Link href={`/admin/professors/${row.CPF}/edit`}>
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
          title="Professores"
          description="Gerencie os professores da academia"
          action={
            <PageHeaderActions
              secondary={<Button variant="outline">Importar</Button>}
              primary={
                <Button asChild>
                  <Link href="/admin/professors/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Novo Professor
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
          title="Professores"
          description="Gerencie os professores da academia"
          action={
            <PageHeaderActions
              secondary={<Button variant="outline">Importar</Button>}
              primary={
                <Button asChild>
                  <Link href="/admin/professors/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Novo Professor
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
        title="Professores"
        description="Gerencie os professores da academia"
        action={
          <PageHeaderActions
            secondary={<Button variant="outline">Importar</Button>}
            primary={
              <Button asChild>
                <Link href="/admin/professors/new">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Novo Professor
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
          placeholder="Buscar por nome, e-mail ou especialidade..."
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
        data={professors}
        keyExtractor={(row) => row.CPF}
        striped
        hoverable
        emptyMessage={search ? 'Nenhum professor encontrado' : 'Nenhum professor cadastrado'}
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
        title="Excluir professor"
        message="Tem certeza que deseja excluir este professor? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
      />

      
      <ConfirmModal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        onConfirm={confirmToggleStatus}
        title={professorToToggle
          ? professors.find(p => p.CPF === professorToToggle)?.Ativo
            ? 'Desativar professor'
            : 'Ativar professor'
          : ''}
        message={professorToToggle
          ? (professors.find(p => p.CPF === professorToToggle)?.Ativo
            ? 'Tem certeza que deseja desativar este professor? Ele não poderá acessar o sistema.'
            : 'Tem certeza que deseja ativar este professor? Ele poderá acessar o sistema novamente.')
          : ''}
        confirmText={professorToToggle
          ? (professors.find(p => p.CPF === professorToToggle)?.Ativo ? 'Desativar' : 'Ativar')
          : ''}
        cancelText="Cancelar"
        variant={professorToToggle && professors.find(p => p.CPF === professorToToggle)?.Ativo ? 'danger' : 'primary'}
      />
    </div>
  );
}