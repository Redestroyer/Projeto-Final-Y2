'use client';

import { useState, useEffect, useMemo } from 'react';
import { PageHeader, PageHeaderActions } from '@/components/layout/PageHeader';
import { Table } from '@/components/ui/Table';
import type { Column } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { FormInput } from '@/components/forms/FormField';
import Link from 'next/link';
import { Pagination } from '@/components/ui/Table';

interface Exercise {
  id: number;
  nome: string;
  grupoMuscular: string;
  equipamento: string | null;
  nivel: string;
  descricaoExecucao: string | null;
  ativo: boolean;
}

interface ExerciseWithId extends Exercise {
  displayId: string;
}

const muscleGroupLabels: Record<string, string> = {
  peito: 'Peito',
  costas: 'Costas',
  ombros: 'Ombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  pernas: 'Pernas',
  gluteos: 'Glúteos',
  abdomen: 'Abdômen',
  cardio: 'Cardio',
};

const equipmentLabels: Record<string, string> = {
  maquina: 'Máquina',
  livre: 'Livre',
  cabo: 'Cabo',
  corpo: 'Peso Corporal',
  outro: 'Outro',
};

const difficultyLabels: Record<string, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

export default function ProfessorExercisesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchExercises = async () => {
      try {
        setLoading(true);
        

        const params = new URLSearchParams();
        if (searchTerm) params.set('search', searchTerm);
        params.set('page', currentPage.toString());
        params.set('limit', itemsPerPage.toString());

        const res = await fetch(`/api/professor/exercises?${params.toString()}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setExercises(data.data || []);
          setTotal(data.pagination?.total || 0);
        } else {
          setError('Erro ao carregar exercícios');
        }
      } catch (err) {
        console.error('Failed to fetch exercises:', err);
        setError('Erro ao carregar exercícios');
      } finally {
        setLoading(false);
      }
    };

    fetchExercises();
  }, [searchTerm, currentPage]);

  const exercisesWithId: ExerciseWithId[] = useMemo(() =>
    exercises.map((ex, index) => ({
      ...ex,
      displayId: `EX-${String(ex.id).padStart(3, '0')}`,
    }))
  , [exercises]);

  const totalPages = Math.ceil(total / itemsPerPage);

  const columns: Column<ExerciseWithId>[] = [
    { key: 'displayId', header: 'ID', render: (row) => <span className="font-mono text-xs text-text-secondary">{row.displayId}</span> },
    { key: 'nome', header: 'Nome', render: (row) => (
      <Link href={`/professor/exercises/${row.id}`} className="font-medium text-text-primary hover:text-orange-600">
        {row.nome}
      </Link>
    )},
    { key: 'grupoMuscular', header: 'Grupo muscular', render: (row) => muscleGroupLabels[row.grupoMuscular] || row.grupoMuscular },
    { key: 'equipamento', header: 'Equipamento', render: (row) => equipmentLabels[row.equipamento || ''] || row.equipamento || '—' },
    { key: 'nivel', header: 'Dificuldade', render: (row) => difficultyLabels[row.nivel] || row.nivel },
    { key: 'actions', header: 'Ações', render: (row) => (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/professor/exercises/${row.id}`} title="Ver detalhes">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </Link>
        </Button>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/professor/exercises/${row.id}/edit`} title="Editar">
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
          title="Exercícios"
          description="Gerencie a biblioteca de exercícios"
          action={
            <PageHeaderActions
              primary={
                <Button asChild>
                  <Link href="/professor/exercises/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Novo Exercício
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
          title="Exercícios"
          description="Gerencie a biblioteca de exercícios"
          action={
            <PageHeaderActions
              primary={
                <Button asChild>
                  <Link href="/professor/exercises/new">
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Novo Exercício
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
        title="Exercícios"
        description="Gerencie a biblioteca de exercícios"
        action={
          <PageHeaderActions
            primary={
              <Button asChild>
                <Link href="/professor/exercises/new">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Novo Exercício
                </Link>
              </Button>
            }
          />
        }
      />

      
      <div className="mb-6">
        <FormInput
          label="Buscar exercícios"
          name="search"
          placeholder="Nome, grupo muscular, equipamento..."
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
        data={exercisesWithId}
        keyExtractor={(row) => row.id.toString()}
        striped
        hoverable
        emptyMessage="Nenhum exercício encontrado"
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