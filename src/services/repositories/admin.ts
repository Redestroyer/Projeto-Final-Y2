import { BaseRepository } from '@/services/repositories/base';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import type { Professor, Student, Plan, Payment, AdminStats, ProfessorFormData, StudentFormData, PlanFormData } from '@/types/admin';
import type { ListParams } from '@/services/repositories/base';

export class ProfessorRepository extends BaseRepository<Professor, ProfessorFormData, Partial<ProfessorFormData>> {
  constructor() {
    super({ basePath: API_ENDPOINTS.admin.professors.list });
  }

  async getStats(): Promise<AdminStats> {
    
    return { totalProfessors: 0, totalStudents: 0, totalPlans: 0, totalRevenue: 0, activeStudents: 0, pendingPayments: 0 };
  }
}

export class StudentRepository extends BaseRepository<Student, StudentFormData, Partial<StudentFormData>> {
  constructor() {
    super({ basePath: API_ENDPOINTS.admin.students.list });
  }
}

export class PlanRepository extends BaseRepository<Plan, PlanFormData, Partial<PlanFormData>> {
  constructor() {
    super({ basePath: API_ENDPOINTS.admin.plans.list });
  }
}

export class PaymentRepository extends BaseRepository<Payment, never, Partial<Payment>> {
  constructor() {
    super({ basePath: API_ENDPOINTS.admin.payments.list });
  }
}

export const professorRepository = new ProfessorRepository();
export const studentRepository = new StudentRepository();
export const planRepository = new PlanRepository();
export const paymentRepository = new PaymentRepository();