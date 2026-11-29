import type { MuscleGroup, Equipment, Difficulty } from '@/types/professor';

export type { MuscleGroup, Equipment, Difficulty };

export const muscleGroupLabels: Record<MuscleGroup, string> = {
  chest: 'Peitoral',
  back: 'Costas',
  shoulders: 'Ombros',
  arms: 'Braços',
  legs: 'Pernas',
  glutes: 'Glúteos',
  abs: 'Abdômen',
  cardio: 'Cardio',
  full_body: 'Corpo Inteiro',
};

export const equipmentLabels: Record<Equipment, string> = {
  barbell: 'Barra',
  dumbbell: 'Halteres',
  machine: 'Máquina',
  cable: 'Polia',
  bodyweight: 'Peso Corporal',
  kettlebell: 'Kettlebell',
  resistance_band: 'Elástico',
  smith_machine: 'Smith Machine',
  other: 'Outro',
};

export const difficultyLabels: Record<Difficulty, string> = {
  beginner: 'Iniciante',
  intermediate: 'Intermediário',
  advanced: 'Avançado',
};

export const frequencyLabels: Record<string, string> = {
  daily: 'Diário',
  '3x_week': '3x por semana',
  '4x_week': '4x por semana',
  '5x_week': '5x por semana',
  custom: 'Personalizado',
};

export const paymentStatusLabels: Record<string, string> = {
  pending: 'Pendente',
  completed: 'Pago',
  failed: 'Falhou',
  refunded: 'Reembolsado',
  overdue: 'Atrasado',
  cancelled: 'Cancelado',
};

export const studentStatusLabels: Record<string, string> = {
  active: 'Ativo',
  inactive: 'Inativo',
  pending: 'Pendente',
};

export const workoutSheetStatusLabels: Record<string, string> = {
  active: 'Ativa',
  inactive: 'Inativa',
  draft: 'Rascunho',
};

export const trainingStatusLabels: Record<string, string> = {
  pending: 'Pendente',
  in_progress: 'Em Andamento',
  completed: 'Concluído',
  skipped: 'Pulado',
};