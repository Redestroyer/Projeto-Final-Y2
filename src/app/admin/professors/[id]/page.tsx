'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';


interface Professor {
  CPF: string;
  Nome: string;
  Email: string;
  Especialidade: string | null;
  Ativo: boolean;
  studentsCount: number;
  workoutSheetsCount: number;
  dataNasc: string | Date;
  Telefone: string | null;
  Sexo: string;
  CREF: string;
}

interface WorkoutSheet {
  id: number;
  Inicio: string | Date;
  validade: string | Date;
  ativa: boolean;
  cpf_professor: string;
  cpf_aluno: string;
  professorName: string;
  studentName: string;
  exercisesCount: number;
}

interface Student {
  CPF: string;
  Nome: string;
  Email: string;
  Ativo: boolean;
  CPFProfessor: string | null;
  idPlano: number;
  professorName: string | null;
  planName: string | null;
  workoutSheetsCount: number;
}

export default function ProfessorDetailPage() {
  const params = useParams();
  const professorId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [professor, setProfessor] = useState<Professor | null>(null);
  const [workoutSheets, setWorkoutSheets] = useState<WorkoutSheet[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        

        const [professorRes, sheetsRes, studentsRes] = await Promise.all([
          fetch(`/api/admin/professors/${professorId}`, { credentials: 'include' }),
          fetch(`/api/admin/workout-sheets?professorId=${professorId}`, { credentials: 'include' }),
          fetch(`/api/admin/students?professorId=${professorId}`, { credentials: 'include' }),
        ]);

        if (professorRes.ok) {
          const data = await professorRes.json();
          setProfessor(data.data);
        } else if (professorRes.status === 404) {
          setError('Professor não encontrado');
        } else {
          setError('Erro ao carregar professor');
        }

        if (sheetsRes.ok) {
          const data = await sheetsRes.json();
          setWorkoutSheets(data.data || []);
        }

        if (studentsRes.ok) {
          const data = await studentsRes.json();
          setStudents(data.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch professor data:', err);
        setError('Erro ao carregar dados do professor');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [professorId]);

  if (loading) {
    return (
      <div>
        <PageHeader title="Detalhes do Professor" description="Carregando..." />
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
      <div>
        <PageHeader
          title="Professor não encontrado"
          description={error}
          action={
            <Button variant="outline" asChild>
              <Link href="/admin/professors">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (!professor) {
    return (
      <div>
        <PageHeader
          title="Professor não encontrado"
          description="O professor solicitado não existe"
          action={
            <Button variant="outline" asChild>
              <Link href="/admin/professors">Voltar à lista</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={professor.Nome}
        description={professor.Especialidade || 'Sem especialidade'}
        action={
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href={`/admin/professors/${professor.CPF}/edit`}>
                Editar
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        <Card className="lg:col-span-1">
          <CardContent className="py-6 text-center">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-orange-100 flex items-center justify-center">
              <span className="text-3xl font-bold text-orange-600">{professor.Nome.charAt(0)}</span>
            </div>
            <h3 className="text-xl font-semibold text-text-primary">{professor.Nome}</h3>
            <p className="text-text-secondary mt-1">{professor.Email}</p>
            <Badge variant={professor.Ativo ? 'success' : 'default'} className="mt-3 inline-block" dot>
              {professor.Ativo ? 'Ativo' : 'Inativo'}
            </Badge>
            <div className="mt-4 pt-4 border-t border-gray-neutral">
              <p className="text-sm text-text-secondary">CREF</p>
              <p className="font-medium text-text-primary">{professor.CREF}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-neutral">
              <p className="text-sm text-text-secondary">Especialidade</p>
              <p className="font-medium text-text-primary">{professor.Especialidade || 'Não informada'}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-neutral">
              <p className="text-sm text-text-secondary">Telefone</p>
              <p className="font-medium text-text-primary">{professor.Telefone || 'Não informado'}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-neutral">
              <p className="text-sm text-text-secondary">Data de nascimento</p>
              <p className="font-medium text-text-primary">{formatDate(professor.dataNasc)}</p>
            </div>
          </CardContent>
        </Card>

        
        <Card className="lg:col-span-2">
          <CardHeader>
            <h3 className="text-lg font-semibold text-text-primary">Estatísticas</h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-text-primary">{professor.studentsCount}</p>
                <p className="text-sm text-text-secondary">Total de Alunos</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-text-primary">{workoutSheets.filter(w => w.ativa).length}</p>
                <p className="text-sm text-text-secondary">Fichas Ativas</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-text-primary">{workoutSheets.length}</p>
                <p className="text-sm text-text-secondary">Total de Fichas</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-text-primary">{students.filter(s => s.Ativo).length}</p>
                <p className="text-sm text-text-secondary">Alunos Ativos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-text-primary">Fichas de Treino</h3>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/workout-sheets">Ver todas</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {workoutSheets.length > 0 ? (
              <div className="space-y-3">
                {workoutSheets.map((sheet) => (
                  <Link
                    key={sheet.id}
                    href={`/admin/workout-sheets/${sheet.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-light transition-colors"
                  >
                    <div>
                      <p className="font-medium text-text-primary">Ficha #{sheet.id} - {sheet.studentName}</p>
                      <p className="text-sm text-text-secondary">{sheet.exercisesCount} exercícios • Início: {formatDate(sheet.Inicio)}</p>
                    </div>
                    <Badge variant={sheet.ativa ? 'success' : 'default'} dot>
                      {sheet.ativa ? 'Ativa' : 'Inativa'}
                    </Badge>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary text-center py-8">Nenhuma ficha cadastrada</p>
            )}
          </CardContent>
        </Card>

        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-text-primary">Alunos</h3>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/students">Ver todos</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {students.length > 0 ? (
              <div className="space-y-3">
                {students.map((student) => (
                  <Link
                    key={student.CPF}
                    href={`/admin/students/${student.CPF}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-light transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-blue-700 font-semibold text-sm">{student.Nome.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-medium text-text-primary">{student.Nome}</p>
                        <p className="text-sm text-text-secondary">{student.Email}</p>
                      </div>
                    </div>
                    <Badge variant={student.Ativo ? 'success' : 'default'} dot>
                      {student.Ativo ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary text-center py-8">Nenhum aluno vinculado</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}