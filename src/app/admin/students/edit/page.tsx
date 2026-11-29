'use client';

import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { FormInput, FormSelect, FormTextarea, MaskedInput } from '@/components/forms';
import { studentFormSchema, type StudentFormInput } from '@/lib/validations';
import { DATE_MASK } from '@/lib/masks';
import { useRouter, useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { z } from 'zod';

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

interface Student {
  CPF: string;
  Nome: string;
  Email: string;
  Telefone: string | null;
  dataNasc: string | Date;
  Sexo: string;
  Ativo: boolean;
  CPFProfessor: string | null;
  idPlano: number;
  professorName: string | null;
  planName: string | null;
  enrollmentDate: string | null;
  address: string | null;
  emergencyContact: string | null;
  medicalNotes: string | null;
}

export default function EditStudentPage() {
  const router = useRouter();
  const params = useParams();
  const studentId = params.id as string;

  const [formData, setFormData] = useState<StudentFormInput>({
    name: '',
    cpf: '',
    email: '',
    birthDate: '',
    sex: 'M',
    phone: '',
    professorId: '',
    planId: '',
    isActive: true,
    address: '',
    emergencyContact: '',
    medicalNotes: '',
    password: '', 
  });
  const [errors, setErrors] = useState<Partial<Record<keyof StudentFormInput, string>>>({});
  const [loading, setLoading] = useState(true);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true);
        

        const [studentRes, professorsRes, plansRes] = await Promise.all([
          fetch(`/api/admin/students/${studentId}`, { credentials: 'include' }),
          fetch('/api/admin/professors?limit=100', { credentials: 'include' }),
          fetch('/api/admin/plans?limit=100', { credentials: 'include' }),
        ]);

        if (studentRes.ok) {
          const data = await studentRes.json();
          const student: Student = data.data;
          if (student) {
            
            const formatBirthDate = (dateStr: string | Date | null): string => {
              if (!dateStr) return '';
              const date = new Date(dateStr);
              const day = String(date.getDate()).padStart(2, '0');
              const month = String(date.getMonth() + 1).padStart(2, '0');
              const year = date.getFullYear();
              return `${day}/${month}/${year}`;
            };

            setFormData({
              name: student.Nome,
              cpf: student.CPF,
              email: student.Email,
              birthDate: formatBirthDate(student.dataNasc),
              sex: student.Sexo as 'M' | 'F' | 'O',
              phone: student.Telefone || '',
              professorId: student.CPFProfessor || '',
              planId: student.idPlano.toString(),
              isActive: student.Ativo,
              address: student.address || '',
              emergencyContact: student.emergencyContact || '',
              medicalNotes: student.medicalNotes || '',
              password: '',
            });
          }
        }

        if (professorsRes.ok) {
          const data = await professorsRes.json();
          setProfessors(data.data.filter((p: Professor) => p.Ativo));
        }

        if (plansRes.ok) {
          const data = await plansRes.json();
          setPlans(data.data.filter((p: Plan) => p.Ativo));
        }
      } catch (err) {
        console.error('Failed to fetch student:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [studentId]);

  const handleChange = (name: string, value: string, rawValue?: string) => {
    
    const finalValue = rawValue ?? value;
    setFormData((prev) => ({ ...prev, [name]: finalValue }));
    if (errors[name as keyof StudentFormInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleMaskedChange = (formatted: string, raw: string, name: string) => {
    handleChange(name, formatted, raw);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const editSchema = studentFormSchema.extend({
      password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres').optional().or(z.literal('')),
    });

    const result = editSchema.safeParse(formData);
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

    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      
      
      const submitData = {
        ...formData,
        birthDate: mysqlBirthDate,
        cpf: formData.cpf.replace(/\D/g, ''),
        phone: (formData.phone ?? '').replace(/\D/g, ''),
      };

      const res = await fetch(`/api/admin/students/${studentId}`, {
        method: 'PUT',
        headers,
        credentials: 'include',
        body: JSON.stringify(submitData),
      });

      if (res.ok) {
        router.push('/admin/students');
      } else {
        const data = await res.json();
        setErrors({ name: data.error?.message || 'Erro ao atualizar aluno' });
      }
    } catch (err) {
      console.error('Failed to update student:', err);
      setErrors({ name: 'Erro ao atualizar aluno' });
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl">
        <PageHeader title="Editar Aluno" description="Carregando..." />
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
        title="Editar Aluno"
        description="Atualize as informações do aluno"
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormSelect
            label="Professor responsável"
            name="professorId"
            value={formData.professorId ?? ''}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.professorId}
            options={[
              { value: '', label: 'Selecione um professor' },
              ...professors.map(p => ({ value: p.CPF, label: `${p.Nome} - ${p.Especialidade || 'Sem especialidade'}` }))
            ]}
            placeholder="Selecione o professor"
          />
          <FormSelect
            label="Plano"
            name="planId"
            value={formData.planId ?? ''}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.planId}
            options={[
              { value: '', label: 'Selecione um plano' },
              ...plans.map(p => ({ value: p.id.toString(), label: `${p.Nome} - R$ ${p.Valor.toFixed(2).replace('.', ',')}/${p.Cobranca === 'monthly' ? 'mês' : `${p.DuracaoMeses} meses`}` }))
            ]}
            placeholder="Selecione o plano"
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
            placeholder="(00) 00000-0000"
          />
          <FormSelect
            label="Sexo"
            name="sex"
            value={formData.sex ?? ''}
            onChange={(e) => handleChange(e.target.name, e.target.value)}
            error={errors.sex}
            options={[
              { value: 'M', label: 'Masculino' },
              { value: 'F', label: 'Feminino' },
              { value: 'O', label: 'Outro' },
            ]}
            placeholder="Selecione"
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