'use client';

import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormInput, FormSelect, FormCheckbox } from '@/components/forms/FormField';
import { workoutSheetFormSchema, type WorkoutSheetFormInput } from '@/lib/validations';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/Toast';

interface ExerciseFormData {
  exerciseId: string;
  sets: number;
  reps: string;
  weight: number;
}

interface StudentOption {
  id: string;
  name: string;
}

interface ExerciseOption {
  id: string;
  name: string;
}

interface ProfessorOption {
  id: string;
  name: string;
}

export default function EditAdminWorkoutSheetPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const sheetId = params.id as string;

  const [formData, setFormData] = useState<WorkoutSheetFormInput & { isActive: boolean }>({
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    studentCpf: '',
    professorCpf: '',
    exercises: [],
    isActive: true,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof WorkoutSheetFormInput | 'isActive', string>>>({});
  const [exercises, setExercises] = useState<ExerciseFormData[]>([
    { exerciseId: '', sets: 3, reps: '10-12', weight: 0 },
  ]);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [exerciseOptions, setExerciseOptions] = useState<ExerciseOption[]>([]);
  const [professorOptions, setProfessorOptions] = useState<ProfessorOption[]>([]);
  const [submitting, setSubmitting] = useState(false);

  
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        

        const [studentsRes, exercisesRes, professorsRes] = await Promise.all([
          fetch('/api/admin/students?limit=100', { credentials: 'include' }),
          fetch('/api/professor/exercises?limit=100', { credentials: 'include' }),
          fetch('/api/admin/professors?limit=100', { credentials: 'include' }),
        ]);

        if (studentsRes.ok) {
          const data = await studentsRes.json();
          setStudents(data.data?.map((s: any) => ({ id: s.CPF, name: s.Nome })) || []);
        }
        if (exercisesRes.ok) {
          const data = await exercisesRes.json();
          setExerciseOptions(data.data?.map((e: any) => ({ id: e.id.toString(), name: e.nome })) || []);
        }
        if (professorsRes.ok) {
          const data = await professorsRes.json();
          setProfessorOptions(data.data?.map((p: any) => ({ id: p.CPF, name: p.Nome })) || []);
        }
      } catch (err) {
        console.error('Failed to fetch options:', err);
      }
    };

    fetchOptions();
  }, []);

  
  useEffect(() => {
    const fetchSheet = async () => {
      try {
        setLoading(true);
        

        const res = await fetch(`/api/admin/workout-sheets/${sheetId}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          const sheet = data.data;
          if (sheet) {
            setFormData({
              startDate: sheet.Inicio ? sheet.Inicio.split('T')[0] : new Date().toISOString().split('T')[0],
              endDate: sheet.validade ? sheet.validade.split('T')[0] : '',
              studentCpf: sheet.cpf_aluno,
              professorCpf: sheet.cpf_professor,
              exercises: sheet.exercises.map((ex: any) => ({
                exerciseId: ex.id_exercicio.toString(),
                sets: ex.series,
                reps: ex.repeticoes,
                weight: ex.cargaKg || 0,
              })),
              isActive: sheet.ativa,
            });
            setExercises(sheet.exercises.map((ex: any) => ({
              exerciseId: ex.id_exercicio.toString(),
              sets: ex.series,
              reps: ex.repeticoes,
              weight: ex.cargaKg || 0,
            })));
          }
        }
      } catch (err) {
        console.error('Failed to fetch workout sheet:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSheet();
  }, [sheetId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setFormData((prev) => ({ ...prev, [name]: checked ?? value }));
    if (errors[name as keyof WorkoutSheetFormInput | 'isActive']) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
    if (errors[name as keyof WorkoutSheetFormInput | 'isActive']) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleIsActiveChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, isActive: checked }));
    if (errors.isActive) {
      setErrors((prev) => ({ ...prev, isActive: undefined }));
    }
  };

  const handleExerciseChange = (index: number, field: string, value: string | number) => {
    const newExercises = [...exercises];
    newExercises[index] = { ...newExercises[index], [field]: value };
    setExercises(newExercises);
    setFormData((prev) => ({ ...prev, exercises: newExercises }));
  };

  const addExercise = () => {
    setExercises([...exercises, { exerciseId: '', sets: 3, reps: '10-12', weight: 0 }]);
  };

  const removeExercise = (index: number) => {
    if (exercises.length <= 1) return;
    const newExercises = exercises.filter((_, i) => i !== index);
    setExercises(newExercises);
    setFormData((prev) => ({ ...prev, exercises: newExercises }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = workoutSheetFormSchema.safeParse(formData);
    if (!result.success) {
      const newErrors: Partial<Record<keyof WorkoutSheetFormInput | 'isActive', string>> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          newErrors[err.path[0] as keyof WorkoutSheetFormInput | 'isActive'] = err.message;
        }
      });
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      const apiPayload = {
        startDate: formData.startDate,
        endDate: formData.endDate,
        isActive: formData.isActive,
        professorCpf: formData.professorCpf,
        studentCpf: formData.studentCpf,
        exercises: formData.exercises.map((ex: any) => ({
          id_exercicio: parseInt(ex.exerciseId, 10),
          series: ex.sets,
          repeticoes: ex.reps,
          cargaKg: ex.weight,
        })),
      };

      const res = await fetch(`/api/admin/workout-sheets/${sheetId}`, {
        method: 'PUT',
        headers,
        credentials: 'include',
        body: JSON.stringify(apiPayload),
      });

      if (res.ok) {
        toast({ type: 'success', title: 'Sucesso', message: 'Ficha de treino atualizada com sucesso' });
        router.push(`/admin/workout-sheets/${sheetId}`);
      } else {
        const errorData = await res.json();
        toast({ type: 'error', title: 'Erro', message: errorData.error?.message || 'Erro ao atualizar ficha de treino' });
      }
    } catch (err) {
      console.error('Failed to update workout sheet:', err);
      toast({ type: 'error', title: 'Erro', message: 'Erro ao atualizar ficha de treino' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl">
        <PageHeader title="Editar Ficha de Treino" description="Carregando..." />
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

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Editar Ficha de Treino"
        description="Atualize as informações da ficha de treino"
      />

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-neutral p-6 space-y-6" noValidate>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormSelect
            label="Aluno"
            name="studentCpf"
            value={formData.studentCpf}
            onChange={handleChange}
            error={errors.studentCpf}
            required
            options={[
              { value: '', label: 'Selecione um aluno' },
              ...students.map(s => ({ value: s.id, label: s.name })),
            ]}
            placeholder="Selecione o aluno"
          />
          <FormSelect
            label="Professor"
            name="professorCpf"
            value={formData.professorCpf || ''}
            onChange={handleChange}
            error={errors.professorCpf}
            required
            options={[
              { value: '', label: 'Selecione um professor' },
              ...professorOptions.map(p => ({ value: p.id, label: p.name })),
            ]}
            placeholder="Selecione o professor"
          />
          <FormInput
            label="Data de início"
            name="startDate"
            type="date"
            value={formData.startDate}
            onChange={handleChange}
            error={errors.startDate}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="Data de validade"
            name="endDate"
            type="date"
            value={formData.endDate}
            onChange={handleChange}
            error={errors.endDate}
          />
          <FormCheckbox
            label="Ficha ativa"
            name="isActive"
            checked={formData.isActive}
            onChange={handleIsActiveChange}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-medium text-text-primary">
              Exercícios da ficha
            </label>
            <Button type="button" variant="outline" size="sm" onClick={addExercise}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Adicionar exercício
            </Button>
          </div>
          <div className="space-y-4" id="exercises-list">
            {exercises.map((exercise, index) => (
              <div key={index} className="bg-gray-light/50 rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-text-primary">Exercício #{index + 1}</span>
                  {exercises.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeExercise(index)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </Button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <FormSelect
                    label="Exercício"
                    name={`exercises.${index}.exerciseId`}
                    value={exercise.exerciseId}
                    onChange={(e) => handleExerciseChange(index, 'exerciseId', e.target.value)}
                    error={errors[`exercises.${index}.exerciseId` as keyof WorkoutSheetFormInput]}
                    required
                    options={[
                      { value: '', label: 'Selecione um exercício' },
                      ...exerciseOptions.map(ex => ({ value: ex.id, label: ex.name })),
                    ]}
                    placeholder="Selecione o exercício"
                    fullWidth
                    mdColSpan={2}
                  />
                  <FormInput
                    label="Séries"
                    name={`exercises.${index}.sets`}
                    type="number"
                    value={exercise.sets}
                    onChange={(e) => handleExerciseChange(index, 'sets', parseInt(e.target.value) || 0)}
                    error={errors[`exercises.${index}.sets` as keyof WorkoutSheetFormInput]}
                    required
                    placeholder="3"
                    fullWidth
                  />
                  <FormInput
                    label="Repetições"
                    name={`exercises.${index}.reps`}
                    value={exercise.reps}
                    onChange={(e) => handleExerciseChange(index, 'reps', e.target.value)}
                    error={errors[`exercises.${index}.reps` as keyof WorkoutSheetFormInput]}
                    required
                    placeholder="10-12"
                    fullWidth
                  />
                  <FormInput
                    label="Carga (kg)"
                    name={`exercises.${index}.weight`}
                    type="number"
                    step="0.5"
                    min="0"
                    value={exercise.weight}
                    onChange={(e) => handleExerciseChange(index, 'weight', parseFloat(e.target.value) || 0)}
                    error={errors[`exercises.${index}.weight` as keyof WorkoutSheetFormInput]}
                    placeholder="0"
                    fullWidth
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-neutral">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={submitting}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting && <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Salvar Alterações
          </Button>
        </div>
      </form>
    </div>
  );
}
