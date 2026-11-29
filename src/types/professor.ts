import type { User } from './user';

export interface Exercise {
  id: string;
  name: string;
  description: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  difficulty: Difficulty;
  instructions: string[];
  imageUrl?: string;
  videoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'legs'
  | 'glutes'
  | 'abs'
  | 'cardio'
  | 'full_body';

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'kettlebell'
  | 'resistance_band'
  | 'smith_machine'
  | 'other';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface WorkoutSheet {
  id: string;
  name: string;
  description: string;
  studentId: string;
  studentName: string;
  professorId: string;
  type: 'A' | 'B' | 'C';
  exercises: WorkoutSheetExercise[];
  frequency: 'daily' | '3x_week' | '4x_week' | '5x_week' | 'custom';
  startDate: string;
  endDate?: string;
  status: 'active' | 'inactive' | 'draft' | 'expired';
  createdAt: string;
  updatedAt: string;
}

export interface WorkoutSheetExercise {
  exerciseId: string;
  exerciseName: string;
  sets: number;
  reps: string; 
  weight?: number; 
  restSeconds: number;
  order: number;
  notes?: string;
}

export interface StudentSummary {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  currentPlan?: string;
  lastWorkout?: string;
  totalWorkouts: number;
  status: 'active' | 'inactive';
}

export interface ExerciseFormData {
  name: string;
  description: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  difficulty: Difficulty;
  instructions: string[];
  imageUrl?: string;
  videoUrl?: string;
}

export interface WorkoutSheetFormData {
  name: string;
  description: string;
  studentId: string;
  exercises: Omit<WorkoutSheetExercise, 'order'>[];
  frequency: WorkoutSheet['frequency'];
  startDate: string;
  endDate?: string;
}

export interface ProfessorStats {
  totalStudents: number;
  activeStudents: number;
  totalWorkoutSheets: number;
  totalExercises: number;
}