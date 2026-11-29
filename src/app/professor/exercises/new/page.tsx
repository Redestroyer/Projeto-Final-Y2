'use client';

import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormInput, FormSelect, FormTextarea, FormCheckbox } from '@/components/forms/FormField';
import { exerciseFormSchema, type ExerciseFormInput } from '@/lib/validations';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function NewExercisePage() {
  const router = useRouter();
  const [formData, setFormData] = useState<ExerciseFormInput & { isActive: boolean }>({
    name: '',
    description: '',
    muscleGroup: 'chest',
    equipment: 'machine',
    difficulty: 'beginner',
    instructions: [''],
    imageUrl: '',
    videoUrl: '',
    isActive: true,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ExerciseFormInput | 'isActive', string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setFormData((prev) => ({ ...prev, [name]: checked ?? value }));
    if (errors[name as keyof ExerciseFormInput | 'isActive']) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleCheckboxChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, isActive: checked }));
    if (errors.isActive) {
      setErrors((prev) => ({ ...prev, isActive: undefined }));
    }
  };

  const handleInstructionChange = (index: number, value: string) => {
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

    const result = exerciseFormSchema.safeParse({ ...formData, instructions: validInstructions });
    if (!result.success) {
      const newErrors: Partial<Record<keyof ExerciseFormInput | 'isActive', string>> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          newErrors[err.path[0] as keyof ExerciseFormInput | 'isActive'] = err.message;
        }
      });
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      const res = await fetch('/api/professor/exercises', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ ...formData, instructions: validInstructions, isActive: formData.isActive }),
      });

      if (res.ok) {
        router.push('/professor/exercises');
      } else {
        const data = await res.json();
        setErrors({ name: data.error?.message || 'Erro ao criar exercício' });
      }
    } catch (err) {
      console.error('Failed to create exercise:', err);
      setErrors({ name: 'Erro ao criar exercício' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Novo Exercício"
        description="Cadastre um novo exercício na biblioteca"
      />

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-neutral p-6 space-y-6" noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="Nome"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            required
            placeholder="Ex: Supino Reto com Barra"
          />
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
            placeholder="Selecione o grupo muscular"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            placeholder="Selecione o equipamento"
          />
          <FormSelect
            label="Nível"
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
            placeholder="Selecione o nível"
          />
        </div>

        <FormTextarea
          label="Descrição da execução"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          placeholder="Descreva como executar o exercício corretamente..."
        />

        <div>
          <label className="block text-sm font-medium text-text-primary mb-3">
            Instruções passo a passo (opcional)
          </label>
          <div className="space-y-2" id="instructions-list">
            {formData.instructions.map((instruction, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={instruction}
                  onChange={(e) => handleInstructionChange(index, e.target.value)}
                  placeholder={`Passo ${index + 1}`}
                  className="flex-1 px-4 py-2.5 text-base border border-gray-neutral rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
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
          <Button type="button" variant="outline" onClick={addInstruction} className="mt-2">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Adicionar instrução
          </Button>
        </div>

        <FormCheckbox
          label="Exercício ativo"
          name="isActive"
          checked={formData.isActive}
          onChange={handleCheckboxChange}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-neutral">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Criando...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Criar Exercício
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}