'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { muscleGroupLabels, equipmentLabels, difficultyLabels, type MuscleGroup, type Equipment, type Difficulty } from '@/lib/labels';


function getLabel<T extends string>(record: Record<T, string>, key: T | string): string {
  return record[key as T] || key;
}
import { formatDate } from '@/lib/utils';
import { ConfirmModal } from '@/components/ui/Modal';

interface Exercise {
  id: number;
  name: string;
  description: string | null;
  muscleGroup: MuscleGroup;
  equipment: Equipment | null;
  difficulty: Difficulty;
  instructions: string[];
  imageUrl: string | null;
  videoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  ativo: boolean;
}

export default function ExerciseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const exerciseId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExercise = async () => {
      try {
        setLoading(true);
        

        const res = await fetch(`/api/professor/exercises/${exerciseId}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setExercise(data.data);
        } else if (res.status === 404) {
          setError('Exercício não encontrado');
        } else {
          setError('Erro ao carregar exercício');
        }
      } catch (err) {
        console.error('Failed to fetch exercise:', err);
        setError('Erro ao carregar exercício');
      } finally {
        setLoading(false);
      }
    };

    fetchExercise();
  }, [exerciseId]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      

      const res = await fetch(`/api/professor/exercises/${exerciseId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (res.ok) {
        router.push('/professor/exercises');
      } else {
        setError('Erro ao excluir exercício');
      }
    } catch (err) {
      console.error('Failed to delete exercise:', err);
      setError('Erro ao excluir exercício');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl">
        <PageHeader title="Detalhes do Exercício" description="Carregando..." />
        <div className="bg-white rounded-xl border border-gray-neutral p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-light rounded w-1/2"></div>
            <div className="h-10 bg-gray-light rounded w-1/3"></div>
            <div className="h-20 bg-gray-light rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl">
        <PageHeader
          title="Exercício não encontrado"
          description={error}
          action={
            <Button variant="outline" asChild>
              <Link href="/professor/exercises">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!exercise) {
    return (
      <div className="max-w-3xl">
        <PageHeader
          title="Exercício não encontrado"
          description="O exercício solicitado não existe"
          action={
            <Button variant="outline" asChild>
              <Link href="/professor/exercises">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={exercise.name}
        description={exercise.description || 'Sem descrição'}
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/professor/exercises">Voltar</Link>
            </Button>
            <Button asChild>
              <Link href={`/professor/exercises/${exercise.id}/edit`}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Editar
              </Link>
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setShowDeleteModal(true)}
              className="ml-auto"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Excluir
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle subtitle="Instruções de execução">Como executar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {exercise.instructions.map((instruction, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-gray-light/50 rounded-lg">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-100 text-orange-700 text-sm font-bold flex items-center justify-center">
                  {index + 1}
                </span>
                <p className="text-text-primary">{instruction}</p>
              </div>
            ))}
            {exercise.instructions.length === 0 && (
              <p className="text-text-secondary text-center py-4">Nenhuma instrução cadastrada.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle subtitle="Informações técnicas">Detalhes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Grupo muscular</p>
              <Badge variant="info" className="mt-1">{getLabel(muscleGroupLabels, exercise.muscleGroup)}</Badge>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Equipamento</p>
              <Badge variant="default" className="mt-1">{exercise.equipment ? getLabel(equipmentLabels, exercise.equipment) : '—'}</Badge>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Dificuldade</p>
              <Badge
                variant={
                  exercise.difficulty === 'beginner' ? 'success' :
                  exercise.difficulty === 'intermediate' ? 'warning' : 'danger'
                }
                className="mt-1"
              >
                {getLabel(difficultyLabels, exercise.difficulty)}
              </Badge>
            </div>
            <div className="pt-4 border-t border-gray-neutral">
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">ID</p>
              <p className="font-mono text-xs text-text-secondary mt-1">{exercise.id}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Criado em</p>
              <p className="text-text-secondary mt-1">{formatDate(exercise.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Atualizado em</p>
              <p className="text-text-secondary mt-1">{formatDate(exercise.updatedAt)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Situação</p>
              <Badge variant={exercise.ativo ? 'success' : 'default'} dot className="mt-1">
                {exercise.ativo ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {exercise.imageUrl && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle subtitle="Imagem de referência">Mídia</CardTitle>
          </CardHeader>
          <CardContent>
            <img
              src={exercise.imageUrl}
              alt={exercise.name}
              className="max-w-full h-auto rounded-lg"
            />
          </CardContent>
        </Card>
      )}

      {exercise.videoUrl && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle subtitle="Vídeo demonstrativo">Mídia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
              <a
                href={exercise.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-600 hover:text-orange-700 font-medium flex items-center gap-2"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Assistir vídeo no YouTube
              </a>
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Excluir Exercício"
        message={`Tem certeza que deseja excluir o exercício "${exercise.name}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
        isLoading={deleting}
      />
    </div>
  );
}