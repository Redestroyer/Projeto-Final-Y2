import { BaseRepository } from '@/services/repositories/base';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import type { Exercise, WorkoutSheet, StudentSummary, ProfessorStats, ExerciseFormData, WorkoutSheetFormData } from '@/types/professor';
import type { WorkoutSheetExercise } from '@/types/professor';
import type { ListParams } from '@/services/repositories/base';

export class ExerciseRepository extends BaseRepository<Exercise, ExerciseFormData, Partial<ExerciseFormData>> {
  constructor() {
    super({ basePath: API_ENDPOINTS.professor.exercises.list });
  }
}

export class WorkoutSheetRepository extends BaseRepository<WorkoutSheet, WorkoutSheetFormData, Partial<WorkoutSheetFormData>> {
  constructor() {
    super({ basePath: API_ENDPOINTS.professor.workoutSheets.list });
  }

  async assign(id: string, studentId: string): Promise<ReturnType<BaseRepository<WorkoutSheet, WorkoutSheetFormData, Partial<WorkoutSheetFormData>>['update']>> {
    return this.update(id, { studentId } as unknown as WorkoutSheetFormData);
  }
}

export class ProfessorStudentRepository extends BaseRepository<StudentSummary, never, never> {
  constructor() {
    super({ basePath: API_ENDPOINTS.professor.students.list });
  }

  async getStats(): Promise<ProfessorStats> {
    return { totalStudents: 0, activeStudents: 0, totalWorkoutSheets: 0, totalExercises: 0 };
  }
}

export const exerciseRepository = new ExerciseRepository();
export const workoutSheetRepository = new WorkoutSheetRepository();
export const professorStudentRepository = new ProfessorStudentRepository();