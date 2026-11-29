'use client';

import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormInput, FormSelect, MaskedInput } from '@/components/forms';
import { professorFormSchema, type ProfessorFormInput } from '@/lib/validations';
import { DATE_MASK } from '@/lib/masks';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { z } from 'zod';

export default function EditProfessorPage() {
  const router = useRouter();
  const params = useParams();
  const professorId = params.id as string;

  const [formData, setFormData] = useState<ProfessorFormInput>({
    name: '',
    email: '',
    password: '',
    cpf: '',
    birthDate: '',
    sex: 'M',
    cref: '',
    phone: '',
    specialty: '',
    isActive: true,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ProfessorFormInput, string>>>({});
  const [loading, setLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const fetchProfessor = async () => {
      try {
        setLoading(true);
        

        const res = await fetch(`/api/admin/professors/${professorId}`, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          const professor = data.data;
          if (professor) {
            
            const formatBirthDate = (dateStr: string | Date | null): string => {
              if (!dateStr) return '';
              const date = new Date(dateStr);
              const day = String(date.getDate()).padStart(2, '0');
              const month = String(date.getMonth() + 1).padStart(2, '0');
              const year = date.getFullYear();
              return `${day}/${month}/${year}`;
            };

            setFormData({
              name: professor.Nome,
              email: professor.Email,
              cpf: professor.CPF,
              birthDate: formatBirthDate(professor.dataNasc),
              sex: professor.Sexo || 'M',
              cref: professor.CREF,
              phone: professor.Telefone || '',
              specialty: professor.Especialidade || 'musculacao',
              isActive: professor.Ativo,
              password: '',
            });
          }
        }
      } catch (err) {
        console.error('Failed to fetch professor:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfessor();
  }, [professorId]);

  const handleChange = (name: string, value: string, rawValue?: string) => {
    
    const finalValue = rawValue ?? value;
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
    if (errors[name as keyof ProfessorFormInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleMaskedChange = (formatted: string, raw: string, name: string) => {
    handleChange(name, formatted, raw);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const editSchema = professorFormSchema.extend({
      password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres').optional().or(z.literal('')),
    });

    const result = editSchema.safeParse(formData);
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

    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      
      
      const submitData = {
        ...formData,
        birthDate: mysqlBirthDate,
        cpf: formData.cpf.replace(/\D/g, ''),
        phone: (formData.phone ?? '').replace(/\D/g, ''),
      };

      const res = await fetch(`/api/admin/professors/${professorId}`, {
        method: 'PUT',
        headers,
        credentials: 'include',
        body: JSON.stringify(submitData),
      });

      if (res.ok) {
        router.push('/admin/professors');
      } else {
        const data = await res.json();
        setErrors({ name: data.error?.message || 'Erro ao atualizar professor' });
      }
    } catch (err) {
      console.error('Failed to update professor:', err);
      setErrors({ name: 'Erro ao atualizar professor' });
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl">
        <PageHeader title="Editar Professor" description="Carregando..." />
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
    <div className="max-w-2xl">
      <PageHeader
        title="Editar Professor"
        description="Atualize as informações do professor"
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
          <FormInput
            label="Email"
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
          <FormInput
            label="CREF"
            name="cref"
            value={formData.cref}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.cref}
            required
            placeholder="CREF 12345-G/SP"
          />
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="Nova senha (opcional)"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.password}
            placeholder="Deixe em branco para manter a atual"
            helperText="Mínimo 8 caracteres, maiúscula, minúscula e número"
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-text-secondary hover:text-text-primary"
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L3 3" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            }
          />
          <FormSelect
            label="Especialidade"
            name="specialty"
            value={formData.specialty ?? ''}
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