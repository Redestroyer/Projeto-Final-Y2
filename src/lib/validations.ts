import { z } from 'zod';
import { DATE_MASK } from '@/lib/masks';

export const emailSchema = z.string().email('Email inválido');

export const passwordSchema = z
  .string()
  .min(8, 'A senha deve ter pelo menos 8 caracteres')
  .regex(/[A-Z]/, 'A senha deve conter pelo menos uma letra maiúscula')
  .regex(/[a-z]/, 'A senha deve conter pelo menos uma letra minúscula')
  .regex(/[0-9]/, 'A senha deve conter pelo menos um número');

export const nameSchema = z
  .string()
  .min(2, 'O nome deve ter pelo menos 2 caracteres')
  .max(100, 'O nome deve ter no máximo 100 caracteres')
  .regex(/^[a-zA-ZÀ-ÿ\s]+$/, 'O nome deve conter apenas letras e espaços');

export const phoneSchema = z
  .string()
  .regex(/^\(\d{2}\)\s\d{4,5}-\d{4}$/, 'Formato de telefone inválido (ex: (11) 99999-9999)')
  .optional()
  .or(z.literal(''));


export const birthDateSchema = z.string().refine(
  (val) => DATE_MASK.validate(val),
  'Data de nascimento inválida (formato: DD/MM/AAAA)'
);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Senha é obrigatória'),
});

export const signupSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    role: z.enum(['admin', 'professor', 'student']),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  });

export const cpfSchema = z
  .string()
  .regex(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, 'CPF inválido (formato: 000.000.000-00)');

export const crefSchema = z
  .string()
  .min(5, 'CREF inválido')
  .max(20, 'CREF inválido');

export const professorFormSchema = z.object({
  name: nameSchema,
  cpf: cpfSchema,
  birthDate: birthDateSchema,
  sex: z.enum(['M', 'F', 'O']),
  phone: phoneSchema.refine(val => val && val.length > 0, 'Telefone é obrigatório'),
  cref: crefSchema,
  specialty: z.string().min(2, 'Especialidade é obrigatória'),
  email: emailSchema,
  password: passwordSchema,
  isActive: z.boolean().default(true),
  bio: z.string().max(500, 'Bio deve ter no máximo 500 caracteres').optional(),
});

export const studentFormSchema = z.object({
  name: nameSchema,
  cpf: cpfSchema,
  birthDate: birthDateSchema,
  sex: z.enum(['M', 'F', 'O']),
  phone: phoneSchema.refine(val => val && val.length > 0, 'Telefone é obrigatório'),
  email: emailSchema,
  password: passwordSchema,
  planId: z.string().min(1, 'Plano é obrigatório'),
  professorId: z.string().min(1, 'Professor é obrigatório'),
  isActive: z.boolean().default(true),
  address: z.string().max(200).optional(),
  emergencyContact: z.string().max(200).optional(),
  medicalNotes: z.string().max(1000).optional(),
});

export const planFormSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  durationMonths: z.number().int().positive('Duração deve ser positiva').min(1, 'Mínimo 1 mês'),
  price: z.number().positive('Preço deve ser positivo'),
  dueDay: z.number().int().min(1, 'Dia mínimo 1').max(31, 'Dia máximo 31'),
  billingType: z.enum(['monthly', 'one_time']),
  description: z.string().max(500).optional(),
  isActive: z.boolean().default(true),
});

export const exerciseFormSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
  description: z.string().max(1000).optional(),
  muscleGroup: z.enum([
    'chest',
    'back',
    'shoulders',
    'arms',
    'legs',
    'glutes',
    'abs',
    'cardio',
    'full_body',
  ]),
  equipment: z.enum([
    'barbell',
    'dumbbell',
    'machine',
    'cable',
    'bodyweight',
    'kettlebell',
    'resistance_band',
    'smith_machine',
    'other',
  ]),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  instructions: z.array(z.string()).min(1, 'Pelo menos uma instrução é obrigatória'),
  imageUrl: z.string().url().optional().or(z.literal('')),
  videoUrl: z.string().url().optional().or(z.literal('')),
});

export const workoutSheetFormSchema = z.object({
  startDate: z.string().min(1, 'Data de início é obrigatória'),
  endDate: z.string().optional(),
  studentCpf: z.string().min(1, 'Aluno é obrigatório'),
  professorCpf: z.string().min(1, 'Professor é obrigatório'),
  exercises: z
    .array(
      z.object({
        exerciseId: z.string().min(1, 'Exercício é obrigatório'),
        sets: z.number().int().positive('Séries devem ser positivas'),
        reps: z.string().min(1, 'Repetições são obrigatórias'),
        weight: z.number().min(0, 'Carga não pode ser negativa').optional(),
      })
    )
    .min(1, 'Pelo menos um exercício é obrigatório'),
  isActive: z.boolean().default(true),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type ProfessorFormInput = z.infer<typeof professorFormSchema>;
export type StudentFormInput = z.infer<typeof studentFormSchema>;
export type PlanFormInput = z.infer<typeof planFormSchema>;
export type ExerciseFormInput = z.infer<typeof exerciseFormSchema>;
export type WorkoutSheetFormInput = z.infer<typeof workoutSheetFormSchema>;