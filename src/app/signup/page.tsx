'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, type SelectOption } from '@/components/ui/Select';
import { MaskedInput } from '@/components/forms';
import { useAuth } from '@/hooks/useAuth';
import { signupSchema, type SignupInput } from '@/lib/validations';
import { cn } from '@/lib/utils';

const sexOptions: SelectOption[] = [
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Feminino' },
  { value: 'O', label: 'Outro' },
];

function validateCPF(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, '');
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleaned.charAt(i)) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned.charAt(9))) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleaned.charAt(i)) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cleaned.charAt(10))) return false;

  return true;
}

interface Plan {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  description: string;
  features: string[];
  maxWorkoutSheets: number;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export default function SignupPage() {
  const router = useRouter();
  const { signup, isLoading } = useAuth();
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [plans, setPlans] = useState<Plan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [formData, setFormData] = useState<SignupInput & { cpf: string; birthDate: string; sex: string; planId: string; terms: boolean }>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    cpf: '',
    birthDate: '',
    sex: '',
    planId: '',
    terms: false,
  });
  const [submitError, setSubmitError] = useState<string | null>(null);

  
  useEffect(() => {
    async function fetchPlans() {
      try {
        const response = await fetch('/api/plans');
        const result = await response.json();
        if (result.data && result.data.length > 0) {
          setPlans(result.data);
          setFormData(prev => ({ ...prev, planId: result.data[0].id }));
        }
      } catch (error) {
        console.error('Failed to fetch plans:', error);
      } finally {
        setPlansLoading(false);
      }
    }
    fetchPlans();
  }, []);

  const validateField = (name: string, value: string) => {
    if (name === 'cpf') {
      const cleaned = value.replace(/\D/g, '');
      if (cleaned.length === 11 && !validateCPF(cleaned)) {
        setErrors((prev) => ({ ...prev, [name]: 'CPF inválido' }));
      } else {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
      return;
    }

    if (name === 'birthDate') {
      const cleaned = value.replace(/\D/g, '');
      if (cleaned.length === 8) {
        const day = parseInt(cleaned.slice(0, 2));
        const month = parseInt(cleaned.slice(2, 4));
        const year = parseInt(cleaned.slice(4, 8));
        const date = new Date(year, month - 1, day);
        const today = new Date();
        let age = today.getFullYear() - year;
        const monthDiff = today.getMonth() - (month - 1);
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
          age--;
        }
        if (age < 16) {
          setErrors((prev) => ({ ...prev, [name]: 'Idade mínima é 16 anos' }));
        } else if (age > 100) {
          setErrors((prev) => ({ ...prev, [name]: 'Data de nascimento inválida' }));
        } else {
          setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
      } else {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
      return;
    }

    if (name === 'terms') {
      setErrors((prev) => ({ ...prev, [name]: value === 'true' ? undefined : 'Você deve aceitar os termos' }));
      return;
    }

    const signupBaseSchema = signupSchema._def.schema as import('zod').ZodObject<any>;
    if (signupBaseSchema.shape[name as keyof SignupInput]) {
      const fieldSchema = signupBaseSchema.shape[name as keyof SignupInput];
      const result = fieldSchema.safeParse(value);
      if (!result.success) {
        setErrors((prev) => ({ ...prev, [name]: result.error.errors[0].message }));
      } else {
        setErrors((prev) => ({ ...prev, [name]: undefined }));
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
    if (submitError) setSubmitError(null);
  };

  const handleMaskedChange = (formatted: string, raw: string, name: string) => {
    setFormData((prev) => ({ ...prev, [name]: formatted }));
    validateField(name, formatted);
    if (submitError) setSubmitError(null);
  };

  const handleCheckboxChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
    validateField(name, checked.toString());
  };

  const handlePlanSelect = (planId: string) => {
    setFormData((prev) => ({ ...prev, planId }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    
    const fieldsToValidate = ['name', 'email', 'password', 'confirmPassword', 'cpf', 'birthDate', 'sex', 'terms'];
    fieldsToValidate.forEach((field) => {
      validateField(field, formData[field as keyof typeof formData] as string);
    });

    if (errors.cpf || errors.birthDate || errors.terms) return;

    const result = signupSchema.safeParse(formData);
    if (!result.success) {
      const newErrors: Partial<Record<string, string>> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          newErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(newErrors);
      return;
    }

    const selectedPlan = plans.find((plan) => plan.id === formData.planId);
    if (!selectedPlan) {
      setSubmitError('Selecione um plano disponível antes de continuar.');
      return;
    }

    const response = await signup({
      ...formData,
      cpf: formData.cpf.replace(/\D/g, ''),
      birthDate: formData.birthDate,
      sex: formData.sex,
      planId: formData.planId,
      planPrice: selectedPlan?.price,
      planDurationDays: selectedPlan?.durationDays,
    });

    if (!response.error && response.data) {
      router.push('/student');
    } else {
      setSubmitError(response.error?.message || 'Erro ao criar conta');
    }
  };

  return (
    <div className="min-h-screen bg-gray-light flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-neutral overflow-hidden">
          
          <div className="bg-navy text-white p-6 lg:p-8">
            <div className="max-w-3xl mx-auto">
              <Link href="/" className="inline-flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
                  </svg>
                </div>
                <span className="text-2xl font-bold">Fit Control</span>
              </Link>
              <h1 className="text-3xl font-bold mb-2">Crie sua conta</h1>
              <p className="text-orange-300">Preencha seus dados e escolha seu plano</p>
            </div>
          </div>

          
          <div className="p-6 lg:p-8">
            {submitError && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm" role="alert">
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              
              <fieldset className="space-y-5">
                <legend className="text-lg font-semibold text-text-primary mb-4">Dados Pessoais</legend>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Input
                    label="Nome completo"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    error={errors.name}
                    placeholder="João Silva"
                    fullWidth
                    required
                  />

                  <Input
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                    placeholder="seu@email.com"
                    fullWidth
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <MaskedInput
                    label="CPF"
                    name="cpf"
                    mask="cpf"
                    value={formData.cpf}
                    onChange={(formatted, raw) => handleMaskedChange(formatted, raw, 'cpf')}
                    error={errors.cpf}
                    required
                    placeholder="000.000.000-00"
                    fullWidth
                  />
                  <MaskedInput
                    label="Data de nascimento"
                    name="birthDate"
                    mask="date"
                    value={formData.birthDate}
                    onChange={(formatted, raw) => handleMaskedChange(formatted, raw, 'birthDate')}
                    error={errors.birthDate}
                    required
                    placeholder="DD/MM/AAAA"
                    fullWidth
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Input
                    label="Senha"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    error={errors.password}
                    placeholder="••••••••"
                    fullWidth
                    required
                    helperText="Mínimo 8 caracteres, com maiúscula, minúscula e número"
                  />

                  <Input
                    label="Confirmar senha"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    error={errors.confirmPassword}
                    placeholder="••••••••"
                    fullWidth
                    required
                  />
                </div>

                <Select
                  label="Sexo"
                  name="sex"
                  value={formData.sex}
                  onChange={handleChange}
                  options={sexOptions}
                  placeholder="Selecione"
                  fullWidth
                  error={errors.sex}
                  required
                />
              </fieldset>

              
              <fieldset className="space-y-5 pt-6 border-t border-gray-neutral">
                <legend className="text-lg font-semibold text-text-primary mb-4">Escolha seu plano</legend>

                {plansLoading ? (
                  <p className="text-sm text-text-secondary" role="status">Carregando planos disponíveis…</p>
                ) : plans.length === 0 ? (
                  <p className="text-sm text-red-700" role="alert">
                    Não foi possível carregar os planos. Atualize a página para tentar novamente.
                  </p>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {plans.map((plan) => {
                    const isSelected = formData.planId === plan.id;
                    const monthlyPrice = (plan.price / (plan.durationDays / 30)).toFixed(2);

                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => handlePlanSelect(plan.id)}
                        className={cn(
                          'relative p-5 rounded-xl border transition-all text-left',
                          isSelected
                            ? 'border-2 border-orange-500 bg-orange-50 shadow-lg'
                            : 'border-gray-neutral hover:border-orange-300 hover:shadow-md hover:bg-white'
                        )}
                        role="radio"
                        aria-checked={isSelected}
                      >
                        {plan.id === 'quarterly' && (
                          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                            <span className="bg-orange-600 text-white text-xs font-medium px-2 py-0.5 rounded-full">
                              Mais Popular
                            </span>
                          </div>
                        )}

                        <div className="text-center mb-4">
                          <h3 className="text-lg font-bold text-text-primary">{plan.name}</h3>
                          <p className="text-text-secondary text-sm mt-1">{plan.description}</p>
                        </div>

                        <div className="mb-4 text-center">
                          <span className="text-3xl font-bold text-text-primary">
                            {formatCurrency(plan.price)}
                          </span>
                          <span className="text-text-secondary"> / {plan.durationDays} dias</span>
                        </div>

                        <div className="mb-4 text-center text-sm text-text-secondary">
                          {formatCurrency(parseFloat(monthlyPrice))}/mês
                        </div>

                        <ul className="space-y-2 mb-5" role="list">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-center gap-2 text-sm text-text-secondary">
                              <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="flex items-center justify-between text-sm text-text-secondary mb-4 p-3 bg-gray-light/50 rounded-lg">
                          <span>Até {plan.maxWorkoutSheets === 999 ? 'ilimitadas' : plan.maxWorkoutSheets} fichas de treino</span>
                        </div>

                        <Button
                          variant={isSelected ? 'primary' : 'outline'}
                          fullWidth
                          className={cn(isSelected && 'bg-orange-600 border-orange-600')}
                        >
                          {isSelected ? 'Selecionado' : 'Selecionar'}
                        </Button>
                      </button>
                    );
                  })}
                </div>
                )}
              </fieldset>

              
              <div className="pt-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.terms}
                    onChange={(e) => handleCheckboxChange('terms', e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                    required
                  />
                  <span className="text-sm text-text-secondary">
                    Aceito os <Link href="/terms" className="text-orange-600 hover:underline">Termos de Uso</Link> e a <Link href="/privacy" className="text-orange-600 hover:underline">Política de Privacidade</Link>
                    <span className="text-red-500">*</span>
                  </span>
                </label>
                {errors.terms && (
                  <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.terms}</p>
                )}
              </div>

              <Button type="submit" fullWidth isLoading={isLoading} size="lg" className="mt-2">
                Criar conta
              </Button>
            </form>

            <p className="mt-6 text-center text-text-secondary">
              Já tem uma conta?{' '}
              <Link href="/login" className="text-orange-600 hover:text-orange-700 font-medium">
                Entrar
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}