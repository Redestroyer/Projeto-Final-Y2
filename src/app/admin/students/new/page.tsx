'use client';

import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormInput, FormSelect, FormTextarea, FormCheckbox, MaskedInput } from '@/components/forms';
import { studentFormSchema, type StudentFormInput } from '@/lib/validations';
import { DATE_MASK } from '@/lib/masks';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

interface Professor {
  CPF: string;
  Nome: string;
  Especialidade: string | null;
  Ativo: boolean;
}

interface Plan {
  id: number;
  Nome: string;
  DuracaoMeses: number;
  Valor: number;
  DiaVencimento: number;
  Cobranca: string | null;
  Ativo: boolean;
}

function generatePassword(length: number = 10): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

export default function NewStudentPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<StudentFormInput>({
    name: '',
    cpf: '',
    birthDate: '',
    sex: 'M',
    phone: '',
    email: '',
    password: '',
    planId: '',
    professorId: '',
    isActive: true,
    address: '',
    emergencyContact: '',
    medicalNotes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof StudentFormInput, string>>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setLoadingOptions(true);
        
        const [professorsRes, plansRes] = await Promise.all([
          fetch('/api/admin/professors?limit=100', { credentials: 'include' }),
          fetch('/api/admin/plans?limit=100', { credentials: 'include' }),
        ]);

        if (professorsRes.ok) {
          const data = await professorsRes.json();
          setProfessors(data.data.filter((p: Professor) => p.Ativo));
        }
        if (plansRes.ok) {
          const data = await plansRes.json();
          setPlans(data.data.filter((p: Plan) => p.Ativo));
        }
      } catch (err) {
        console.error('Failed to fetch options:', err);
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchOptions();
  }, []);

  const activeProfessors = professors;
  const activePlans = plans;

  const handleChange = (name: string, value: string, rawValue?: string) => {
    
    
    const finalValue = value;
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
    if (errors[name as keyof StudentFormInput]) {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = studentFormSchema.safeParse(formData);
    if (!result.success) {
      const newErrors: Partial<Record<keyof StudentFormInput, string>> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          newErrors[err.path[0] as keyof StudentFormInput] = err.message;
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

      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(submitData),
      });

      if (res.ok) {
        router.push('/admin/students');
      } else {
        const data = await res.json();
        setErrors({ name: data.error?.message || 'Erro ao criar aluno' });
      }
    } catch (err) {
      console.error('Failed to create student:', err);
      setErrors({ name: 'Erro ao criar aluno' });
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingOptions) {
    return (
      <div className="max-w-3xl">
        <PageHeader title="Novo Aluno" description="Carregando..." />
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
        title="Novo Aluno"
        description="Cadastre um novo aluno no sistema"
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
            label="E-mail"
            name="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.email}
            required
            placeholder="aluno@email.com"
          />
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
                onClick={() => {
                  const newPassword = generatePassword();
                  setFormData((prev) => ({ ...prev, password: newPassword }));
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                className="h-10 px-3"
              >
                Gerar senha
              </Button>
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormSelect
            label="Plano"
            name="planId"
            value={formData.planId}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.planId}
            required
            options={[
              { value: '', label: 'Selecione um plano' },
              ...activePlans.map(p => ({
                value: p.id.toString(),
                label: `${p.Nome} - R$ ${Number(p.Valor).toFixed(2).replace('.', ',')}/${p.Cobranca === 'monthly' ? 'mês' : `${p.DuracaoMeses} meses`}`
              }))
            ]}
            placeholder="Selecione o plano"
          />
          <FormSelect
            label="Professor responsável"
            name="professorId"
            value={formData.professorId}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.professorId}
            required
            options={[
              { value: '', label: 'Selecione um professor' },
              ...activeProfessors.map(p => ({ value: p.CPF, label: `${p.Nome} - ${p.Especialidade || 'Sem especialidade'}` }))
            ]}
            placeholder="Selecione o professor"
          />
          <FormCheckbox
            label="Matrícula ativa"
            name="isActive"
            checked={formData.isActive}
            onChange={handleCheckboxChange}
          />
        </div>

        <FormInput
          label="Endereço"
          name="address"
          value={formData.address}
          onChange={(e) => handleChange(e.target.name, e.target.value)}
          error={errors.address}
          placeholder="Rua, número, bairro, cidade/UF"
        />

        <FormInput
          label="Contato de emergência"
          name="emergencyContact"
          value={formData.emergencyContact}
          onChange={(e) => handleChange(e.target.name, e.target.value)}
          error={errors.emergencyContact}
          placeholder="Nome - Telefone"
        />

        <FormTextarea
          label="Observações médicas (opcional)"
          name="medicalNotes"
          value={formData.medicalNotes}
          onChange={(e) => handleChange(e.target.name, e.target.value)}
          rows={3}
          placeholder="Alergias, restrições, lesões prévias..."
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