import type { WorkoutSheet, WorkoutSheetExercise, Exercise } from './professor';

export interface StudentWorkoutSheet extends WorkoutSheet {
  progress: WorkoutProgress[];
  completionRate: number;
}

export interface WorkoutProgress {
  id: string;
  workoutSheetId: string;
  exerciseId: string;
  exerciseName: string;
  date: string;
  completedSets: CompletedSet[];
  notes?: string;
  rating?: 1 | 2 | 3 | 4 | 5; 
}

export interface CompletedSet {
  setNumber: number;
  reps: number;
  weight?: number;
  rpe?: number; 
  completed: boolean;
}

export interface TrainingSession {
  id: string;
  workoutSheetId: string;
  workoutSheetName: string;
  date: string;
  startTime?: string;
  endTime?: string;
  exercises: TrainingExercise[];
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  notes?: string;
}

export interface TrainingExercise {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: string;
  targetRestSeconds: number;
  completedSets: CompletedSet[];
  order: number;
}

export interface ProgressMetrics {
  totalWorkouts: number;
  completedWorkouts: number;
  totalVolume: number; 
  currentStreak: number;
  longestStreak: number;
  favoriteMuscleGroup: string;
  completionRate: number;
  weeklyProgress: WeeklyProgress[];
  monthlyVolume: MonthlyVolume[];
}

export interface WeeklyProgress {
  week: string; 
  workoutsCompleted: number;
  workoutsPlanned: number;
  volume: number;
}

export interface MonthlyVolume {
  month: string; 
  volume: number;
  workouts: number;
}

export interface ExerciseProgress {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  history: ExerciseProgressPoint[];
  currentMax?: number; 
  progressRate: number; 
}

export interface ExerciseProgressPoint {
  date: string;
  volume: number;
  maxWeight: number;
  totalReps: number;
  sets: number;
}

export interface PaymentSummary {
  id: string;
  planName: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'completed' | 'overdue' | 'cancelled';
  paymentMethod?: string;
  paidAt?: string;
}