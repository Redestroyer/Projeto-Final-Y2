import type { User } from './user';

export interface Professor extends User {
  role: 'professor';
  cpf: string;
  phone: string;
  cref: string;
  specialty: string;
  bio?: string;
  isActive: boolean;
  studentsCount: number;
  workoutSheetsCount: number;
}

export interface Student extends User {
  role: 'student';
  cpf: string;
  birthDate: string;
  sex: 'M' | 'F' | 'O';
  phone: string;
  professorId?: string;
  planId?: string;
  enrollmentDate: string;
  isActive: boolean;
  address?: string;
  emergencyContact?: string;
  medicalNotes?: string;
  workoutSheetsCount?: number;
}

export type BillingType = 'monthly' | 'one_time';

export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMonths: number;
  dueDay: number;
  billingType: BillingType;
  features: string[];
  maxWorkoutSheets: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  studentId: string;
  studentName: string;
  planId: string;
  planName: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'overdue';
  paymentMethod: 'credit_card' | 'pix' | 'boleto' | 'cash';
  dueDate: string;
  paidAt?: string;
  createdAt: string;
}

export interface AdminStats {
  totalProfessors: number;
  totalStudents: number;
  totalPlans: number;
  totalRevenue: number;
  activeStudents: number;
  pendingPayments: number;
}

export interface ProfessorFormData {
  name: string;
  cpf: string;
  phone: string;
  cref: string;
  specialty: string;
  email: string;
  password: string;
  isActive: boolean;
  bio?: string;
}

export interface StudentFormData {
  name: string;
  cpf: string;
  birthDate: string;
  sex: 'M' | 'F' | 'O';
  phone: string;
  email: string;
  planId: string;
  professorId: string;
  isActive: boolean;
  address?: string;
  emergencyContact?: string;
  medicalNotes?: string;
}

export interface PlanFormData {
  name: string;
  durationMonths: number;
  price: number;
  dueDay: number;
  billingType: BillingType;
  description: string;
  isActive: boolean;
}