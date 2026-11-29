'use client';

import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormInput, FormSelect, FormCheckbox, MaskedInput } from '@/components/forms';
import { professorFormSchema, type ProfessorFormInput } from '@/lib/validations';
import { DATE_MASK } from '@/lib/masks';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

function generatePassword(length: number = 10): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

export default function NewProfessorPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<ProfessorFormInput>({
    name: '',
    cpf: '',
    birthDate: '',
    sex: 'M',
    phone: '',
    cref: '',
    specialty: '',
    email: '',
    password: '',
    isActive: true,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ProfessorFormInput, string>>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (name: string, value: string, rawValue?: string) => {
    
    
    const finalValue = value;
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
    if (errors[name as keyof ProfessorFormInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleMaskedChange = (formatted: string, raw: string, name: string) => {
    handleChange(name, formatted); 
  };

  const handleCheckboxChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, isActive: checked }));
    if (errors.isActive) {
      setErrors((prev) => ({ ...prev, isActive: undefined }));
    }
  };

  const handleGeneratePassword = () => {
    const newPassword = generatePassword();
    setFormData((prev) => ({ ...prev, password: newPassword }));
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = professorFormSchema.safeParse(formData);
    if (!result.success) {
      const newErrors: Partial<Record<keyof ProfessorFormInput, string>> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          newErrors[err.path[0] as keyof ProfessorFormInput] = err.message;
        }
      });
      setErrors(newErrors);
      return;
    }

    
    const mysqlBirthDate = DATE_MASK.toMySQLFormat(formData.birthDate);
    if (!mysqlBirthDate) {
      setErrors({ birthDate: 'Data de nascimento inválida' });
      return;
    }

    setIsLoading(true);
    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      
      
      const submitData = {
        ...formData,
        birthDate: mysqlBirthDate,
        cpf: formData.cpf.replace(/\D/g, ''),
        phone: (formData.phone ?? '').replace(/\D/g, ''),
      };

      const res = await fetch('/api/admin/professors', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(submitData),
      });

      if (res.ok) {
        router.push('/admin/professors');
      } else {
        const data = await res.json();
        setErrors({ name: data.error?.message || 'Erro ao criar professor' });
      }
    } catch (err) {
      console.error('Failed to create professor:', err);
      setErrors({ name: 'Erro ao criar professor' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Novo Professor"
        description="Cadastre um novo professor no sistema"
      />

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-neutral p-6 space-y-6" noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="Nome completo"
            name="name"
            value={formData.name}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.name}
            required
            placeholder="João Silva"
          />
          <MaskedInput
            label="CPF"
            name="cpf"
            mask="cpf"
            value={formData.cpf}
            onChange={(formatted, raw) => handleMaskedChange(formatted, raw, 'cpf')}
            error={errors.cpf}
            required
            placeholder="000.000.000-00"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MaskedInput
            label="Data de nascimento"
            name="birthDate"
            mask="date"
            value={formData.birthDate}
            onChange={(formatted, raw) => handleMaskedChange(formatted, raw, 'birthDate')}
            error={errors.birthDate}
            required
            placeholder="DD/MM/AAAA"
          />
          <FormSelect
            label="Sexo"
            name="sex"
            value={formData.sex ?? ''}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.sex}
            required
            options={[
              { value: 'M', label: 'Masculino' },
              { value: 'F', label: 'Feminino' },
              { value: 'O', label: 'Outro' },
            ]}
            placeholder="Selecione"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <MaskedInput
            label="Telefone"
            name="phone"
            mask="phone"
            value={formData.phone ?? ''}
            onChange={(formatted, raw) => handleMaskedChange(formatted, raw, 'phone')}
            error={errors.phone}
            required
            placeholder="(00) 00000-0000"
          />
          <FormInput
            label="CREF"
            name="cref"
            value={formData.cref}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.cref}
            required
            placeholder="CREF 000000-SP"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormSelect
            label="Especialidade"
            name="specialty"
            value={formData.specialty}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.specialty}
            required
            options={[
              { value: 'musculacao', label: 'Musculação e Hipertrofia' },
              { value: 'emagrecimento', label: 'Emagrecimento e Condicionamento' },
              { value: 'fisioterapia', label: 'Fisioterapia e Reabilitação' },
              { value: 'funcional', label: 'Treinamento Funcional' },
              { value: 'outro', label: 'Outro' },
            ]}
            placeholder="Selecione a especialidade"
          />
          <FormInput
            label="E-mail"
            name="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.email}
            required
            placeholder="professor@email.com"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="Senha provisória"
            name="password"
            type="password"
            value={formData.password}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.password}
            required
            placeholder="••••••••"
            helperText="Mínimo 8 caracteres, maiúscula, minúscula e número"
            rightIcon={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleGeneratePassword}
                className="h-10 px-3"
              >
                Gerar senha
              </Button>
            }
          />
          <FormCheckbox
            label="Professor ativo"
            name="isActive"
            checked={formData.isActive}
            onChange={handleCheckboxChange}
          />
        </div>

        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="text-sm text-orange-800">
              <p className="font-medium">Senha provisória</p>
              <p>O professor entra com este e-mail e a senha provisória, e troca a senha no primeiro acesso.</p>
            </div>
          </div>
        </div>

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