'use client';

import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormInput, FormSelect, FormTextarea, FormCheckbox } from '@/components/forms/FormField';
import { planFormSchema, type PlanFormInput } from '@/lib/validations';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function NewPlanPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<PlanFormInput>({
    name: '',
    durationMonths: 1,
    price: 0,
    dueDay: 10,
    billingType: 'monthly',
    description: '',
    isActive: true,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof PlanFormInput, string>>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    let parsedValue: string | number | boolean = value;

    if (name === 'price' || name === 'durationMonths' || name === 'dueDay') {
      parsedValue = value === '' ? 0 : Number(value);
    }

    setFormData((prev) => ({ ...prev, [name]: checked ?? parsedValue }));
    if (errors[name as keyof PlanFormInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleCheckboxChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, isActive: checked }));
    if (errors.isActive) {
      setErrors((prev) => ({ ...prev, isActive: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = planFormSchema.safeParse(formData);
    if (!result.success) {
      const newErrors: Partial<Record<keyof PlanFormInput, string>> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          newErrors[err.path[0] as keyof PlanFormInput] = err.message;
        }
      });
      setErrors(newErrors);
      return;
    }
    setIsLoading(true);
    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      const res = await fetch('/api/admin/plans', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        router.push('/admin/plans');
      } else {
        const data = await res.json();
        setErrors({ name: data.error?.message || 'Erro ao criar plano' });
      }
    } catch (err) {
      console.error('Failed to create plan:', err);
      setErrors({ name: 'Erro ao criar plano' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Novo Plano"
        description="Crie um novo plano de assinatura"
      />

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-neutral p-6 space-y-6" noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="Nome do plano"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={errors.name}
            required
            placeholder="Ex: Plano Mensal Premium"
          />
          <FormInput
            label="Valor (R$)"
            name="price"
            type="number"
            step="0.01"
            min="0"
            value={String(formData.price)}
            onChange={handleChange}
            error={errors.price}
            required
            placeholder="149.90"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormInput
            label="Duração (meses)"
            name="durationMonths"
            type="number"
            min="1"
            max="24"
            value={String(formData.durationMonths)}
            onChange={handleChange}
            error={errors.durationMonths}
            required
            placeholder="1"
          />
          <FormInput
            label="Dia de vencimento"
            name="dueDay"
            type="number"
            min="1"
            max="31"
            value={String(formData.dueDay)}
            onChange={handleChange}
            error={errors.dueDay}
            required
            placeholder="10"
          />
          <FormSelect
            label="Tipo de cobrança"
            name="billingType"
            value={formData.billingType}
            onChange={handleChange}
            error={errors.billingType}
            required
            options={[
              { value: 'monthly', label: 'Mensal' },
              { value: 'one_time', label: 'À vista' },
            ]}
            placeholder="Selecione o tipo"
          />
        </div>

        <FormTextarea
          label="Descrição"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          placeholder="Descreva o que está incluído no plano..."
        />

        <FormCheckbox
          label="Plano ativo"
          name="isActive"
          checked={formData.isActive}
          onChange={handleCheckboxChange}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-neutral">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isLoading}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Salvar
          </Button>
        </div>
      </form>
    </div>
  );
}