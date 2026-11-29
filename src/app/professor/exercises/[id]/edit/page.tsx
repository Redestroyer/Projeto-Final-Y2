'use client';

import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormInput, FormSelect, FormTextarea } from '@/components/forms/FormField';
import { exerciseFormSchema, type ExerciseFormInput } from '@/lib/validations';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { type MuscleGroup, type Equipment, type Difficulty } from '@/lib/labels';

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

export default function EditExercisePage() {
  const router = useRouter();
  const params = useParams();
  const exerciseId = params.id as string;

  const [formData, setFormData] = useState<ExerciseFormInput>({
    name: '',
    description: '',
    muscleGroup: 'chest',
    equipment: 'machine',
    difficulty: 'beginner',
    instructions: [''],
    imageUrl: '',
    videoUrl: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ExerciseFormInput, string>>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExercise = async () => {
      try {
        setLoading(true);
        

        const res = await fetch(`/api/professor/exercises/${exerciseId}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          const exercise: Exercise = data.data;
          if (exercise) {
            setFormData({
              name: exercise.name,
              description: exercise.description || '',
              muscleGroup: exercise.muscleGroup as MuscleGroup,
              equipment: (exercise.equipment || 'machine') as Equipment,
              difficulty: exercise.difficulty as Difficulty,
              instructions: exercise.instructions.length > 0 ? exercise.instructions : [''],
              imageUrl: exercise.imageUrl || '',
              videoUrl: exercise.videoUrl || '',
            });
          }
        }
      } catch (err) {
        console.error('Failed to fetch exercise:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchExercise();
  }, [exerciseId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof ExerciseFormInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleInstructionsChange = (index: number, value: string) => {
    const newInstructions = [...formData.instructions];
    newInstructions[index] = value;
    setFormData((prev) => ({ ...prev, instructions: newInstructions }));
  };

  const addInstruction = () => {
    setFormData((prev) => ({ ...prev, instructions: [...prev.instructions, ''] }));
  };

  const removeInstruction = (index: number) => {
    if (formData.instructions.length <= 1) return;
    const newInstructions = formData.instructions.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, instructions: newInstructions }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    
    const validInstructions = formData.instructions.filter(i => i.trim() !== '');
    if (validInstructions.length === 0) {
      setErrors({ instructions: 'Pelo menos uma instrução é obrigatória' });
      return;
    }

    const result = exerciseFormSchema.safeParse({ ...formData, instructions: validInstructions });
    if (!result.success) {
      const newErrors: Partial<Record<keyof ExerciseFormInput, string>> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          newErrors[err.path[0] as keyof ExerciseFormInput] = err.message;
        }
      });
      setErrors(newErrors);
      return;
    }

    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      const res = await fetch(`/api/professor/exercises/${exerciseId}`, {
        method: 'PUT',
        headers,
        credentials: 'include',
        body: JSON.stringify({ ...formData, instructions: validInstructions }),
      });

      if (res.ok) {
        router.push(`/professor/exercises/${exerciseId}`);
      } else {
        const data = await res.json();
        setErrors({ name: data.error?.message || 'Erro ao atualizar exercício' });
      }
    } catch (err) {
      console.error('Failed to update exercise:', err);
      setErrors({ name: 'Erro ao atualizar exercício' });
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl">
        <PageHeader title="Editar Exercício" description="Carregando..." />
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
    <div className="max-w-3xl">
      <PageHeader
        title="Editar Exercício"
        description="Atualize as informações do exercício"
      />

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-neutral p-6 space-y-6" noValidate>
        <FormInput
          label="Nome"
          name="name"
          value={formData.name}
          onChange={handleChange}
          error={errors.name}
          required
          placeholder="Ex: Supino reto"
        />

        <FormTextarea
          label="Descrição (opcional)"
          name="description"
          value={formData.description}
          onChange={handleChange}
          error={errors.description}
          rows={3}
          placeholder="Breve descrição do exercício..."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormSelect
            label="Grupo muscular"
            name="muscleGroup"
            value={formData.muscleGroup}
            onChange={handleChange}
            error={errors.muscleGroup}
            required
            options={[
              { value: 'chest', label: 'Peitoral' },
              { value: 'back', label: 'Costas' },
              { value: 'shoulders', label: 'Ombros' },
              { value: 'arms', label: 'Braços' },
              { value: 'legs', label: 'Pernas' },
              { value: 'glutes', label: 'Glúteos' },
              { value: 'abs', label: 'Abdominais' },
              { value: 'cardio', label: 'Cardio' },
              { value: 'full_body', label: 'Corpo inteiro' },
            ]}
            placeholder="Selecione"
          />
          <FormSelect
            label="Equipamento"
            name="equipment"
            value={formData.equipment}
            onChange={handleChange}
            error={errors.equipment}
            required
            options={[
              { value: 'barbell', label: 'Barra' },
              { value: 'dumbbell', label: 'Halter' },
              { value: 'machine', label: 'Máquina' },
              { value: 'cable', label: 'Polia' },
              { value: 'bodyweight', label: 'Peso corporal' },
              { value: 'kettlebell', label: 'Kettlebell' },
              { value: 'resistance_band', label: 'Banda elástica' },
              { value: 'smith_machine', label: 'Smith machine' },
              { value: 'other', label: 'Outro' },
            ]}
            placeholder="Selecione"
          />
          <FormSelect
            label="Dificuldade"
            name="difficulty"
            value={formData.difficulty}
            onChange={handleChange}
            error={errors.difficulty}
            required
            options={[
              { value: 'beginner', label: 'Iniciante' },
              { value: 'intermediate', label: 'Intermediário' },
              { value: 'advanced', label: 'Avançado' },
            ]}
            placeholder="Selecione"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="block text-sm font-medium text-text-primary">Instruções</label>
            <Button type="button" variant="outline" size="sm" onClick={addInstruction}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Adicionar
            </Button>
          </div>
          <div className="space-y-3" id="instructions-list">
            {formData.instructions.map((instruction, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="text-sm text-text-secondary w-6 text-center">{index + 1}.</span>
                <FormInput
                  label={`Instrução ${index + 1}`}
                  name={`instructions.${index}`}
                  value={instruction}
                  onChange={(e) => handleInstructionsChange(index, e.target.value)}
                  error={errors.instructions}
                  placeholder={`Passo ${index + 1}`}
                  fullWidth
                />
                {formData.instructions.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeInstruction(index)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </Button>
                )}
              </div>
            ))}
          </div>
          {errors.instructions && (
            <p className="mt-2 text-sm text-red-600">{errors.instructions}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="URL da imagem (opcional)"
            name="imageUrl"
            type="url"
            value={formData.imageUrl}
            onChange={handleChange}
            error={errors.imageUrl}
            placeholder="https://exemplo.com/imagem.jpg"
          />
          <FormInput
            label="URL do vídeo (opcional)"
            name="videoUrl"
            type="url"
            value={formData.videoUrl}
            onChange={handleChange}
            error={errors.videoUrl}
            placeholder="https://youtube.com/watch?v=..."
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-neutral">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit">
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