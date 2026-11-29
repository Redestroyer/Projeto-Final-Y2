'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';
import { useMobile } from '@/hooks/useMobile';
import { cn } from '@/lib/utils';
import { WorkoutBlock } from '@/components/student/WorkoutBlock';
import { useToast } from '@/components/ui/Toast';


const weightSchema = (val: number) => {
  if (val < 0) return 'Carga não pode ser negativa';
  if (val > 500) return 'Carga máxima é 500kg';
  return null;
};

const repsSchema = (val: number) => {
  if (val < 1) return 'Mínimo 1 repetição';
  if (val > 100) return 'Máximo 100 repetições';
  return null;
};

const rpeSchema = (val: number) => {
  if (val < 1) return 'RPE mínimo é 1';
  if (val > 10) return 'RPE máximo é 10';
  return null;
};

interface TrainingExercise {
  id_treinoRealizado: number;
  id_exercicio: number;
  series: number;
  repeticoes: string;
  cargaUsadaKg: number | null;
  exerciseName: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: string;
  targetRestSeconds: number;
  orderNum: number;
}

interface TrainingSession {
  id: number;
  data: string;
  completo: boolean;
  id_ficha: number;
  startTime?: string | null;
  endTime?: string | null;
}

interface TrainingDetail {
  session: TrainingSession;
  exercises: TrainingExercise[];
  sheet: {
    id: number;
    Inicio: string;
    validade: string;
    ativa: boolean;
    cpf_professor: string;
    cpf_aluno: string;
    exercises: Array<{
      id_ficha: number;
      id_exercicio: number;
      series: number;
      repeticoes: string;
      cargaKg: number | null;
      exerciseName: string;
      muscleGroup: string;
      equipment: string;
    }>;
    completionRate: number;
  };
}

interface ValidationErrors {
  weight?: Record<number, string>;
  reps?: Record<number, string>;
  rpe?: Record<number, string>;
}

interface TrainingState {
  completedSets: Record<string, Record<number, boolean>>;
  setWeights: Record<string, Record<number, number>>;
  setReps: Record<string, Record<number, number>>;
  setRPEs: Record<string, Record<number, number>>;
}

export default function TrainingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;
  const isMobile = useMobile('lg');
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [detail, setDetail] = useState<TrainingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [errors, setErrors] = useState<Record<string, ValidationErrors>>({});
  const [isPaused, setIsPaused] = useState(false);
  const [pauseStart, setPauseStart] = useState<number | null>(null);
  const [totalPausedMs, setTotalPausedMs] = useState(0);

  
  const [state, setState] = useState<TrainingState>({
    completedSets: {},
    setWeights: {},
    setReps: {},
    setRPEs: {},
  });

  
  useEffect(() => {
    if (!isPaused || !pauseStart) return;
    const interval = setInterval(() => {
      setTotalPausedMs(prev => prev + 1000);
    }, 1000);
    return () => clearInterval(interval);
  }, [isPaused, pauseStart]);

  
  const validateField = useCallback((exerciseId: string, field: 'weight' | 'reps' | 'rpe', setNumber: number, value: number) => {
    let error: string | null = null;
    if (field === 'weight') error = weightSchema(value);
    else if (field === 'reps') error = repsSchema(value);
    else if (field === 'rpe') error = rpeSchema(value);

    setErrors(prev => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        [field]: {
          ...prev[exerciseId]?.[field],
          [setNumber]: error || undefined,
        },
      },
    }));
  }, []);

  
  const clearError = useCallback((exerciseId: string, field: 'weight' | 'reps' | 'rpe', setNumber: number) => {
    setErrors(prev => {
      const exErrors = prev[exerciseId];
      if (!exErrors) return prev;
      const fieldErrors = exErrors[field];
      if (!fieldErrors) return prev;
      const newFieldErrors = { ...fieldErrors };
      delete newFieldErrors[setNumber];
      const newExErrors = { ...exErrors, [field]: newFieldErrors };
      if (Object.keys(newFieldErrors).length === 0) delete newExErrors[field];
      if (Object.keys(newExErrors).length === 0) {
        const newErrors = { ...prev };
        delete newErrors[exerciseId];
        return newErrors;
      }
      return { ...prev, [exerciseId]: newExErrors };
    });
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  
  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        

        const res = await fetch(`/api/student/training/${sessionId}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setDetail(data.data);
        } else if (res.status === 404) {
          setError('Treino não encontrado');
        } else {
          setError('Erro ao carregar treino');
        }
      } catch (err) {
        console.error('Failed to fetch training detail:', err);
        setError('Erro ao carregar treino');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [sessionId]);

  
  useEffect(() => {
    if (!detail) return;

    const initialSets: Record<string, Record<number, boolean>> = {};
    const initialWeights: Record<string, Record<number, number>> = {};
    const initialReps: Record<string, Record<number, number>> = {};
    const initialRPEs: Record<string, Record<number, number>> = {};

    detail.exercises.forEach((exercise) => {
      const exId = exercise.id_exercicio.toString();
      initialSets[exId] = {};
      initialWeights[exId] = {};
      initialReps[exId] = {};
      initialRPEs[exId] = {};

      
      for (let i = 1; i <= exercise.targetSets; i++) {
        initialSets[exId][i] = false;
        initialWeights[exId][i] = 0;
        initialReps[exId][i] = parseInt(exercise.targetReps.split('-')[0]) || 10;
        initialRPEs[exId][i] = 0;
      }

    });

    setState({
      completedSets: initialSets,
      setWeights: initialWeights,
      setReps: initialReps,
      setRPEs: initialRPEs,
    });
  }, [detail]);

  const toggleSet = (exerciseId: string, setNumber: number) => {
    setState(prev => ({
      ...prev,
      completedSets: {
        ...prev.completedSets,
        [exerciseId]: {
          ...prev.completedSets[exerciseId],
          [setNumber]: !prev.completedSets[exerciseId]?.[setNumber],
        },
      },
    }));
  };

  const isSetCompleted = (exerciseId: string, setNumber: number) => {
    return state.completedSets[exerciseId]?.[setNumber] || false;
  };

  const allSetsCompleted = (exercise: TrainingExercise) => {
    for (let i = 1; i <= exercise.targetSets; i++) {
      if (!isSetCompleted(exercise.id_exercicio.toString(), i)) return false;
    }
    return true;
  };

  const getTotalSets = () => {
    return detail?.exercises.reduce((acc, ex) => acc + ex.targetSets, 0) || 0;
  };

  const getCompletedSetsCount = () => {
    let count = 0;
    detail?.exercises.forEach((exercise) => {
      for (let i = 1; i <= exercise.targetSets; i++) {
        if (isSetCompleted(exercise.id_exercicio.toString(), i)) count++;
      }
    });
    return count;
  };

  const getProgressPercentage = () => {
    const total = getTotalSets();
    if (total === 0) return 0;
    return Math.round((getCompletedSetsCount() / total) * 100);
  };

  const handleSaveWorkout = async () => {
    if (!detail) return;

    setIsSaving(true);
    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      const exercisesData = detail.exercises.map(ex => {
        const exId = ex.id_exercicio.toString();
        return {
          exerciseId: ex.id_exercicio,
          series: ex.targetSets,
          reps: ex.targetReps,
          weight: state.setWeights[exId]?.[1] || 0,
          completedSets: Object.entries(state.completedSets[exId] || {})
            .filter(([_, completed]) => completed)
            .map(([setNum, _]) => ({
              setNumber: parseInt(setNum),
              completed: true,
              weight: state.setWeights[exId]?.[parseInt(setNum)] || 0,
              reps: state.setReps[exId]?.[parseInt(setNum)] || parseInt(ex.targetReps.split('-')[0]) || 10,
              rpe: state.setRPEs[exId]?.[parseInt(setNum)] || 0,
            })),
        };
      });

      const res = await fetch(`/api/student/training/${sessionId}`, {
        method: 'PUT',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          completo: true,
          endTime: new Date().toISOString(),
          exercises: exercisesData,
        }),
      });

      if (res.ok) {
        setIsSaving(false);
        setShowCompleteModal(true);
      } else {
        setIsSaving(false);
        setError('Erro ao salvar treino');
      }
    } catch (err) {
      console.error('Failed to save workout:', err);
      setIsSaving(false);
      setError('Erro ao salvar treino');
    }
  };

  const handleCompleteWorkout = () => {
    setShowCompleteModal(false);
    router.push('/student/training');
  };

  if (!mounted || loading) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="text-center p-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
        </div>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <p className="text-text-secondary">Carregando...</p>
      </div>
    );
  }

  const session = detail.session;
  const exercises = detail.exercises;
  const sheet = detail.sheet;

  
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const checkBlocked = async () => {
      try {
        
        const res = await fetch('/api/student/payments?type=status', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setIsBlocked(data.data?.isBlocked || false);
        }
      } catch (err) {
        console.error('Failed to check payment status:', err);
      }
    };
    checkBlocked();
  }, []);

  const sessionStatus = session.completo ? 'completed' : (session.data === new Date().toISOString().split('T')[0] ? 'in_progress' : 'pending');
  const trainingStatusLabels: Record<string, string> = {
    completed: 'Concluído',
    in_progress: 'Em andamento',
    pending: 'Pendente',
  };

  return (
    <WorkoutBlock>
      <div className="space-y-6">
        
        <PageHeader
          title={sheet.exercises.length > 0 ? `Ficha #${sheet.id}` : 'Treino'}
          description={`Treino de ${formatDate(session.data)}`}
          action={
            <div className="flex gap-2">
              {sessionStatus === 'in_progress' && !isBlocked && (
                <Button
                  variant="outline"
                  onClick={() => {
                    if (isPaused) {
                      setTotalPausedMs(prev => prev + Date.now() - (pauseStart || Date.now()));
                      setPauseStart(null);
                      setIsPaused(false);
                      toast({ type: 'info', title: 'Treino retomado', message: 'O cronômetro continua a partir de onde parou.' });
                    } else {
                      setPauseStart(Date.now());
                      setIsPaused(true);
                      toast({ type: 'warning', title: 'Treino pausado', message: 'O cronômetro foi pausado. Clique novamente para retomar.' });
                    }
                  }}
                >
                  {isPaused ? (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z" />
                      </svg>
                      Retomar
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Pausar
                    </>
                  )}
                </Button>
              )}
              {sessionStatus === 'completed' && (
                <Button variant="outline">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Exportar
                </Button>
              )}
            </div>
          }
        />

        
        {isMobile && sessionStatus === 'in_progress' && !isBlocked && (
          <Card className="bg-orange-50 border-orange-200 sticky top-16 z-10" padding="sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-text-primary">Progresso do Treino</span>
              <span className="text-sm font-bold text-orange-600">{getProgressPercentage()}%</span>
            </div>
            <div className="h-2 bg-orange-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-600 rounded-full transition-all duration-300"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>
            <p className="text-xs text-text-secondary mt-1">
              {getCompletedSetsCount()} de {getTotalSets()} séries concluídas
            </p>
          </Card>
        )}

        
        <Card>
          <CardContent className="py-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary">{sheet.exercises.length > 0 ? `Ficha #${sheet.id}` : 'Treino'}</h3>
                  <p className="text-sm text-text-secondary">
                    {formatDate(session.data)} • {exercises.length} exercícios
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={
                  (sessionStatus === 'completed' ? 'text-green-600 bg-green-50' :
                  sessionStatus === 'in_progress' ? 'text-orange-600 bg-orange-50' :
                  'text-gray-600 bg-gray-50') + ' px-3 py-1 text-sm rounded-full'
                }>
                  {trainingStatusLabels[sessionStatus]}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        
        {!isMobile && sessionStatus === 'in_progress' && !isBlocked && (
          <Card className="bg-orange-50 border-orange-200" padding="sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-text-primary">Progresso do Treino</span>
              <span className="text-sm font-bold text-orange-600">{getProgressPercentage()}%</span>
            </div>
            <div className="h-2 bg-orange-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-600 rounded-full transition-all duration-300"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>
            <p className="text-xs text-text-secondary mt-1">
              {getCompletedSetsCount()} de {getTotalSets()} séries concluídas
            </p>
          </Card>
        )}

        
        <div className="space-y-4">
          {exercises.map((exercise, exIndex) => {
            const exId = exercise.id_exercicio.toString();
            return (
              <Card key={exercise.id_exercicio}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-semibold">
                        {exIndex + 1}
                      </span>
                      <div>
                        <h3 className="font-semibold text-text-primary">{exercise.exerciseName}</h3>
                        <p className="text-sm text-text-secondary">
                          {exercise.muscleGroup} • {exercise.targetSets} séries • {exercise.targetReps} reps
                        </p>
                      </div>
                    </div>
                    {allSetsCompleted(exercise) && (
                      <Badge variant="success" className="text-sm">
                        Concluído
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  
                  {isMobile ? (
                    <div className="space-y-3">
                      {Array.from({ length: exercise.targetSets }, (_, i) => i + 1).map((setNum) => {
                        const completed = isSetCompleted(exId, setNum);
                        const targetReps = parseInt(exercise.targetReps.split('-')[0]) || 10;
                        const currentWeight = state.setWeights[exId]?.[setNum] || 0;
                        const currentReps = state.setReps[exId]?.[setNum] || targetReps;
                        const currentRPE = state.setRPEs[exId]?.[setNum] || 0;

                        return (
                          <div
                            key={setNum}
                            className={cn(
                              'rounded-xl p-4 transition-all border-2',
                              completed
                                ? 'bg-green-50 border-green-300'
                                : 'bg-white border-gray-200'
                            )}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="font-medium text-text-primary">Série {setNum}</span>
                              <button
                                onClick={() => toggleSet(exId, setNum)}
                                className={cn(
                                  'min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all',
                                  completed
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-100 text-gray-400 hover:bg-orange-100 hover:text-orange-600'
                                )}
                                disabled={sessionStatus === 'completed' || isBlocked}
                              >
                                {completed ? (
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                ) : (
                                  <span className="font-bold">{setNum}</span>
                                )}
                              </button>
                            </div>

                            {completed && (
                              <div className="grid grid-cols-3 gap-3">
                                <div>
                                  <label className="text-xs text-text-secondary block mb-1">Carga (kg)</label>
                                  <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    value={currentWeight}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value) || 0;
                                      setState(prev => ({
                                        ...prev,
                                        setWeights: {
                                          ...prev.setWeights,
                                          [exId]: {
                                            ...prev.setWeights[exId],
                                            [setNum]: val,
                                          },
                                        },
                                      }));
                                      validateField(exId, 'weight', setNum, val);
                                    }}
                                    onBlur={() => {
                                      const val = currentWeight;
                                      if (weightSchema(val)) validateField(exId, 'weight', setNum, val);
                                      else clearError(exId, 'weight', setNum);
                                    }}
                                    className={cn(
                                      "w-full px-3 py-2 rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-orange-500",
                                      errors[exId]?.weight?.[setNum] ? 'border-red-500' : 'border-gray-300'
                                    )}
                                    disabled={sessionStatus === 'completed' || isBlocked}
                                  />
                                  {errors[exId]?.weight?.[setNum] && (
                                    <p className="text-xs text-red-600 mt-1">{errors[exId]?.weight?.[setNum]}</p>
                                  )}
                                </div>
                                <div>
                                  <label className="text-xs text-text-secondary block mb-1">Reps</label>
                                  <input
                                    type="number"
                                    min="1"
                                    max="50"
                                    value={currentReps}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value) || targetReps;
                                      setState(prev => ({
                                        ...prev,
                                        setReps: {
                                          ...prev.setReps,
                                          [exId]: {
                                            ...prev.setReps[exId],
                                            [setNum]: val,
                                          },
                                        },
                                      }));
                                      validateField(exId, 'reps', setNum, val);
                                    }}
                                    onBlur={() => {
                                      const val = currentReps;
                                      if (repsSchema(val)) validateField(exId, 'reps', setNum, val);
                                      else clearError(exId, 'reps', setNum);
                                    }}
                                    className={cn(
                                      "w-full px-3 py-2 rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-orange-500",
                                      errors[exId]?.reps?.[setNum] ? 'border-red-500' : 'border-gray-300'
                                    )}
                                    disabled={sessionStatus === 'completed' || isBlocked}
                                  />
                                  {errors[exId]?.reps?.[setNum] && (
                                    <p className="text-xs text-red-600 mt-1">{errors[exId]?.reps?.[setNum]}</p>
                                  )}
                                </div>
                                <div>
                                  <label className="text-xs text-text-secondary block mb-1">RPE</label>
                                  <input
                                    type="number"
                                    min="1"
                                    max="10"
                                    value={currentRPE}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value) || 0;
                                      setState(prev => ({
                                        ...prev,
                                        setRPEs: {
                                          ...prev.setRPEs,
                                          [exId]: {
                                            ...prev.setRPEs[exId],
                                            [setNum]: val,
                                          },
                                        },
                                      }));
                                      validateField(exId, 'rpe', setNum, val);
                                    }}
                                    onBlur={() => {
                                      const val = currentRPE;
                                      if (rpeSchema(val)) validateField(exId, 'rpe', setNum, val);
                                      else clearError(exId, 'rpe', setNum);
                                    }}
                                    className={cn(
                                      "w-full px-3 py-2 rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-orange-500",
                                      errors[exId]?.rpe?.[setNum] ? 'border-red-500' : 'border-gray-300'
                                    )}
                                    disabled={sessionStatus === 'completed' || isBlocked}
                                  />
                                  {errors[exId]?.rpe?.[setNum] && (
                                    <p className="text-xs text-red-600 mt-1">{errors[exId]?.rpe?.[setNum]}</p>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                     
                    <>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                        {Array.from({ length: exercise.targetSets }, (_, i) => i + 1).map((setNum) => {
                          const completed = isSetCompleted(exId, setNum);
                          return (
                            <button
                              key={setNum}
                              onClick={() => toggleSet(exId, setNum)}
                              className={cn(
                                'p-3 min-h-[44px] rounded-lg text-center transition-all',
                                completed
                                  ? 'bg-green-100 border-2 border-green-500'
                                  : 'bg-gray-50 border-2 border-gray-200 hover:border-orange-300'
                              )}
                              disabled={sessionStatus === 'completed' || isBlocked}
                            >
                              <div className="text-xs text-text-secondary">Série {setNum}</div>
                              <div className="font-semibold text-text-primary">
                                {completed ? '✓' : `${exercise.targetReps}`}
                              </div>
                              <div className="text-xs text-text-secondary">{state.setWeights[exId]?.[setNum] || 0}kg</div>
                              <div className="text-xs text-text-secondary">RPE {state.setRPEs[exId]?.[setNum] || '—'}</div>
                            </button>
                          );
                        })}
                      </div>

                      
                      {exercise.targetSets > 0 && Array.from({ length: exercise.targetSets }, (_, i) => i + 1).some(setNum => isSetCompleted(exId, setNum)) && (
                        <div className="space-y-3 pt-4 border-t border-gray-neutral">
                          <h4 className="text-sm font-medium text-text-secondary">Detalhes das séries concluídas</h4>
                          <div className="grid grid-cols-4 gap-3">
                            {Array.from({ length: exercise.targetSets }, (_, i) => i + 1)
                              .filter(setNum => isSetCompleted(exId, setNum))
                              .map((setNum) => {
                                const currentWeight = state.setWeights[exId]?.[setNum] || 0;
                                const currentReps = state.setReps[exId]?.[setNum] || parseInt(exercise.targetReps.split('-')[0]) || 10;
                                const currentRPE = state.setRPEs[exId]?.[setNum] || 0;
                                return (
                                  <div key={setNum} className="bg-green-50 rounded-lg p-3">
                                    <p className="text-xs text-text-secondary mb-2">Série {setNum}</p>
                                    <div className="grid grid-cols-3 gap-2">
                                      <div className="flex flex-col gap-1">
                                        <label className="text-xs text-text-secondary">Carga (kg)</label>
                                        <input
                                          type="number"
                                          step="0.5"
                                          min="0"
                                          value={currentWeight}
                                          onChange={(e) => {
                                            const val = parseFloat(e.target.value) || 0;
                                            setState(prev => ({
                                              ...prev,
                                              setWeights: {
                                                ...prev.setWeights,
                                                [exId]: {
                                                  ...prev.setWeights[exId],
                                                  [setNum]: val,
                                                },
                                              },
                                            }));
                                            validateField(exId, 'weight', setNum, val);
                                          }}
                                          onBlur={() => {
                                            const val = currentWeight;
                                            if (weightSchema(val)) validateField(exId, 'weight', setNum, val);
                                            else clearError(exId, 'weight', setNum);
                                          }}
                                          className={cn(
                                            "px-2 py-1 border rounded text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-orange-500",
                                            errors[exId]?.weight?.[setNum] ? 'border-red-500' : 'border-gray-300'
                                          )}
                                          placeholder="Carga"
                                          disabled={sessionStatus === 'completed' || isBlocked}
                                        />
                                        {errors[exId]?.weight?.[setNum] && (
                                          <p className="text-xs text-red-600">{errors[exId]?.weight?.[setNum]}</p>
                                        )}
                                      </div>
                                      <div className="flex flex-col gap-1">
                                        <label className="text-xs text-text-secondary">Reps</label>
                                        <input
                                          type="number"
                                          min="1"
                                          max="50"
                                          value={currentReps}
                                          onChange={(e) => {
                                            const val = parseInt(e.target.value) || currentReps;
                                            setState(prev => ({
                                              ...prev,
                                              setReps: {
                                                ...prev.setReps,
                                                [exId]: {
                                                  ...prev.setReps[exId],
                                                  [setNum]: val,
                                                },
                                              },
                                            }));
                                            validateField(exId, 'reps', setNum, val);
                                          }}
                                          onBlur={() => {
                                            const val = currentReps;
                                            if (repsSchema(val)) validateField(exId, 'reps', setNum, val);
                                            else clearError(exId, 'reps', setNum);
                                          }}
                                          className={cn(
                                            "px-2 py-1 border rounded text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-orange-500",
                                            errors[exId]?.reps?.[setNum] ? 'border-red-500' : 'border-gray-300'
                                          )}
                                          placeholder="Reps"
                                          disabled={sessionStatus === 'completed' || isBlocked}
                                        />
                                        {errors[exId]?.reps?.[setNum] && (
                                          <p className="text-xs text-red-600">{errors[exId]?.reps?.[setNum]}</p>
                                        )}
                                      </div>
                                      <div className="flex flex-col gap-1">
                                        <label className="text-xs text-text-secondary">RPE</label>
                                        <input
                                          type="number"
                                          min="1"
                                          max="10"
                                          value={currentRPE}
                                          onChange={(e) => {
                                            const val = parseInt(e.target.value) || 0;
                                            setState(prev => ({
                                              ...prev,
                                              setRPEs: {
                                                ...prev.setRPEs,
                                                [exId]: {
                                                  ...prev.setRPEs[exId],
                                                  [setNum]: val,
                                                },
                                              },
                                            }));
                                            validateField(exId, 'rpe', setNum, val);
                                          }}
                                          onBlur={() => {
                                            const val = currentRPE;
                                            if (rpeSchema(val)) validateField(exId, 'rpe', setNum, val);
                                            else clearError(exId, 'rpe', setNum);
                                          }}
                                          className={cn(
                                            "px-2 py-1 border rounded text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-orange-500",
                                            errors[exId]?.rpe?.[setNum] ? 'border-red-500' : 'border-gray-300'
                                          )}
                                          placeholder="RPE"
                                          disabled={sessionStatus === 'completed' || isBlocked}
                                        />
                                        {errors[exId]?.rpe?.[setNum] && (
                                          <p className="text-xs text-red-600">{errors[exId]?.rpe?.[setNum]}</p>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        
        {(sessionStatus === 'in_progress' || sessionStatus === 'pending') && !isBlocked && (
          <div className={cn('sticky bottom-0 lg:static', isMobile ? 'bg-white border-t border-gray-neutral p-4' : '')}>
            <Button
              className="w-full"
              size="lg"
              onClick={handleSaveWorkout}
              disabled={isSaving || getCompletedSetsCount() === 0}
            >
              {isSaving ? (
                <>
                  <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Salvando...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Finalizar Treino
                </>
              )}
            </Button>
            {getCompletedSetsCount() === 0 && (
              <p className="text-center text-sm text-text-secondary mt-2">Complete pelo menos uma série para finalizar</p>
            )}
          </div>
        )}

        
        {showCompleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <Card className="w-full max-w-md" padding="lg">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-2">Treino Concluído!</h3>
                <p className="text-text-secondary mb-6">
                  Parabéns! Você completou {getCompletedSetsCount()} séries em {exercises.length} exercícios.
                  Seu progresso foi salvo e os gráficos foram atualizados.
                </p>
                <Button className="w-full" size="lg" onClick={handleCompleteWorkout}>
                  Voltar ao Início
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </WorkoutBlock>
  );
}