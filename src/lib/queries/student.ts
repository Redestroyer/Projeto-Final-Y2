import { query, queryOne, execute, transaction } from '@/lib/db';
import mysql from 'mysql2/promise';



export interface StudentWorkoutSheet {
  id: number;
  Inicio: string | Date;
  validade: string | Date;
  ativa: boolean;
  cpf_professor: string;
  cpf_aluno: string;
  exercises: StudentWorkoutSheetExercise[];
  completionRate: number;
}

export interface StudentWorkoutSheetExercise {
  id_ficha: number;
  id_exercicio: number;
  series: number;
  repeticoes: string;
  cargaKg: number | null;
  exerciseName: string;
  muscleGroup: string;
  equipment: string;
}

export async function getStudentWorkoutSheets(studentCpf: string): Promise<StudentWorkoutSheet[]> {
  const sheets = await query<StudentWorkoutSheet>(`
    SELECT ft.*, p.Nome as professorName
    FROM FichaTreino ft
    JOIN Professor prof ON ft.cpf_professor = prof.CPF
    JOIN Usuario p ON prof.CPF = p.CPF
    WHERE ft.cpf_aluno = ?
    ORDER BY ft.id DESC
  `, [studentCpf]);

  for (const sheet of sheets) {
    sheet.exercises = await getWorkoutSheetExercises(sheet.id);
    sheet.completionRate = await getSheetCompletionRate(sheet.id, studentCpf);
  }

  return sheets;
}

export async function getActiveStudentWorkoutSheets(studentCpf: string): Promise<StudentWorkoutSheet[]> {
  const sheets = await query<StudentWorkoutSheet>(`
    SELECT ft.*, p.Nome as professorName
    FROM FichaTreino ft
    JOIN Professor prof ON ft.cpf_professor = prof.CPF
    JOIN Usuario p ON prof.CPF = p.CPF
    WHERE ft.cpf_aluno = ? AND ft.ativa = TRUE AND ft.validade >= CURDATE()
    ORDER BY ft.id DESC
  `, [studentCpf]);

  for (const sheet of sheets) {
    sheet.exercises = await getWorkoutSheetExercises(sheet.id);
    sheet.completionRate = await getSheetCompletionRate(sheet.id, studentCpf);
  }

  return sheets;
}

export async function getWorkoutSheetExercises(sheetId: number): Promise<StudentWorkoutSheetExercise[]> {
  return query<StudentWorkoutSheetExercise>(`
    SELECT
      fe.*, e.nome as exerciseName, e.grupoMuscular as muscleGroup, e.equipamento as equipment
    FROM FichaExercicio fe
    JOIN Exercicio e ON fe.id_exercicio = e.id
    WHERE fe.id_ficha = ?
    ORDER BY fe.id_exercicio
  `, [sheetId]);
}

export async function getStudentWorkoutSheetById(sheetId: number, studentCpf: string): Promise<StudentWorkoutSheet | null> {
  const sheet = await queryOne<StudentWorkoutSheet>(
    'SELECT * FROM FichaTreino WHERE id = ? AND cpf_aluno = ?',
    [sheetId, studentCpf]
  );

  if (!sheet) return null;

  sheet.exercises = await getWorkoutSheetExercises(sheetId);
  sheet.completionRate = await getSheetCompletionRate(sheetId, studentCpf);
  return sheet;
}

export async function getSheetCompletionRate(sheetId: number, studentCpf: string): Promise<number> {
  const result = await queryOne<{ completed: number; total: number }>(`
    SELECT
      COUNT(DISTINCT CASE WHEN tr.completo = TRUE THEN tr.id_ficha END) as completed,
      COUNT(DISTINCT tr.id_ficha) as total
    FROM TreinoRealizado tr
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    WHERE ft.id = ? AND ft.cpf_aluno = ?
  `, [sheetId, studentCpf]);

  if (!result || result.total === 0) return 0;
  return Math.round((result.completed / result.total) * 100);
}



export interface TrainingSession {
  id: number;
  data: string | Date;
  completo: boolean;
  id_ficha: number;
  startTime?: string | null;
  endTime?: string | null;
  Inicio?: string | Date | null;
  validade?: string | Date | null;
  ativa?: boolean | null;
  cpf_professor?: string | null;
  cpf_aluno?: string | null;
}

export interface TrainingExercise {
  id_treinoRealizado: number;
  id_exercicio: number;
  series: number;
  repeticoes: string;
  cargaUsadaKg: number | null;
  exerciseName: string;
  muscleGroup: string;
  equipment: string;
  targetSets: number;
  targetReps: string;
  targetRestSeconds: number;
  orderNum: number;
}

export async function getStudentTrainingHistory(studentCpf: string, page = 1, limit = 10): Promise<{ data: TrainingSession[]; total: number }> {
  const offset = (page - 1) * limit;

  const countSql = `
    SELECT COUNT(*) as total
    FROM TreinoRealizado tr
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    WHERE ft.cpf_aluno = ?
  `;
  const [{ total }] = await query<{ total: number }>(countSql, [studentCpf]);

  const dataSql = `
    SELECT tr.*
    FROM TreinoRealizado tr
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    WHERE ft.cpf_aluno = ?
    ORDER BY tr.data DESC, tr.id DESC
    LIMIT ? OFFSET ?
  `;
  const data = await query<TrainingSession>(dataSql, [studentCpf, limit, offset]);

  return { data, total };
}

export async function getTrainingDetail(trainingId: number, studentCpf: string): Promise<{ session: TrainingSession; exercises: TrainingExercise[]; sheet: StudentWorkoutSheet } | null> {
  const session = await queryOne<TrainingSession>(`
    SELECT tr.*, ft.Inicio, ft.validade, ft.ativa, ft.cpf_professor, ft.cpf_aluno
    FROM TreinoRealizado tr
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    WHERE tr.id = ? AND ft.cpf_aluno = ?
  `, [trainingId, studentCpf]);

  if (!session) return null;

  const exercises = await query<TrainingExercise>(`
    SELECT
      ? as id_treinoRealizado, fe.id_exercicio,
      COALESCE(re.series, fe.series) as series,
      COALESCE(re.repeticoes, fe.repeticoes) as repeticoes,
      re.cargaUsadaKg,
      e.nome as exerciseName, e.grupoMuscular as muscleGroup, e.equipamento as equipment,
      fe.series as targetSets, fe.repeticoes as targetReps, 120 as targetRestSeconds,
      1 as orderNum
    FROM FichaExercicio fe
    JOIN Exercicio e ON fe.id_exercicio = e.id
    LEFT JOIN RegistroExercicio re
      ON re.id_treinoRealizado = ? AND re.id_exercicio = fe.id_exercicio
    WHERE fe.id_ficha = ?
    ORDER BY e.nome
  `, [trainingId, trainingId, session.id_ficha]);

  const sheet: StudentWorkoutSheet = {
    id: session.id_ficha,
    Inicio: session.Inicio!,
    validade: session.validade!,
    ativa: session.ativa!,
    cpf_professor: session.cpf_professor!,
    cpf_aluno: session.cpf_aluno!,
    exercises: exercises.map(e => ({
      id_ficha: session.id_ficha,
      id_exercicio: e.id_exercicio,
      series: e.targetSets,
      repeticoes: e.targetReps,
      cargaKg: e.cargaUsadaKg,
      exerciseName: e.exerciseName,
      muscleGroup: e.muscleGroup,
      equipment: e.equipment || '',
    })),
    completionRate: 100,
  };

  return { session, exercises, sheet };
}

export class StudentWorkoutSheetUnavailableError extends Error {}
export class StudentTrainingNotFoundError extends Error {}
export class StudentExerciseNotInWorkoutError extends Error {}

export async function createTrainingSession(data: {
  sheetId: number;
  studentCpf: string;
}): Promise<number> {
  const result = await execute(
    `INSERT INTO TreinoRealizado (data, completo, id_ficha, startTime)
     SELECT CURDATE(), FALSE, ft.id, CURRENT_TIME()
     FROM FichaTreino ft
     WHERE ft.id = ? AND ft.cpf_aluno = ? AND ft.ativa = TRUE AND ft.validade >= CURDATE()`,
    [data.sheetId, data.studentCpf]
  );

  if (result.affectedRows !== 1) {
    throw new StudentWorkoutSheetUnavailableError('Ficha indisponível para este aluno');
  }

  return result.insertId;
}

export async function updateTrainingSession(trainingId: number, studentCpf: string, data: {
  completo?: boolean;
}): Promise<void> {
  
  const session = await queryOne<{ id: number }>(`
    SELECT tr.id
    FROM TreinoRealizado tr
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    WHERE tr.id = ? AND ft.cpf_aluno = ?
  `, [trainingId, studentCpf]);

  if (!session) {
    throw new Error('Treino não encontrado ou acesso negado');
  }

  const updates: string[] = [];
  const params: unknown[] = [];

  if (data.completo !== undefined) {
    updates.push('completo = ?');
    params.push(data.completo);
    
    updates.push('endTime = CURRENT_TIME()');
  }

  if (updates.length > 0) {
    params.push(trainingId);
    await execute(`UPDATE TreinoRealizado SET ${updates.join(', ')} WHERE id = ?`, params);
  }
}

export async function saveExerciseRecord(data: {
  trainingId: number;
  exerciseId: number;
  series: number;
  reps: string;
  weight: number | null;
  studentCpf: string;
}): Promise<void> {
  
  const session = await queryOne<{ id: number }>(`
    SELECT tr.id
    FROM TreinoRealizado tr
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    JOIN FichaExercicio fe ON fe.id_ficha = ft.id AND fe.id_exercicio = ?
    WHERE tr.id = ? AND ft.cpf_aluno = ?
  `, [data.exerciseId, data.trainingId, data.studentCpf]);

  if (!session) {
    throw new Error('Treino não encontrado ou acesso negado');
  }

  await execute(
    `INSERT INTO RegistroExercicio (id_treinoRealizado, id_exercicio, series, repeticoes, cargaUsadaKg)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE series = VALUES(series), repeticoes = VALUES(repeticoes), cargaUsadaKg = VALUES(cargaUsadaKg)`,
    [data.trainingId, data.exerciseId, data.series, data.reps, data.weight]
  );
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
  exerciseId: number;
  exerciseName: string;
  muscleGroup: string;
  history: ExerciseProgressPoint[];
  currentMax: number;
  progressRate: number;
}

export interface ExerciseProgressPoint {
  date: string;
  volume: number;
  maxWeight: number;
  totalReps: number;
  sets: number;
}

export async function getStudentProgress(studentCpf: string): Promise<ProgressMetrics> {
  
  const [workoutStats, volumeStats, streakStats, recentWorkoutDates, muscleGroupStats] = await Promise.all([
    queryOne<{ total: number; completed: number; rate: number }>(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN completo = TRUE THEN 1 ELSE 0 END) as completed,
        ROUND(SUM(CASE WHEN completo = TRUE THEN 1 ELSE 0 END) / COUNT(*) * 100, 1) as rate
      FROM TreinoRealizado tr
      JOIN FichaTreino ft ON tr.id_ficha = ft.id
      WHERE ft.cpf_aluno = ?
    `, [studentCpf]),
    queryOne<{ totalVolume: number }>(`
      SELECT COALESCE(SUM(re.cargaUsadaKg * re.series * CASE
        WHEN re.repeticoes REGEXP '^[0-9]+$' THEN CAST(re.repeticoes AS UNSIGNED)
        ELSE 0
      END), 0) as totalVolume
      FROM RegistroExercicio re
      JOIN TreinoRealizado tr ON re.id_treinoRealizado = tr.id
      JOIN FichaTreino ft ON tr.id_ficha = ft.id
      WHERE ft.cpf_aluno = ? AND tr.completo = TRUE
    `, [studentCpf]),
    queryOne<{ longestStreak: number }>(`
      SELECT (SELECT MAX(streak) FROM (
          SELECT COUNT(*) as streak
          FROM (
            SELECT
              workoutDate,
              ROW_NUMBER() OVER (ORDER BY workoutDate) as rn
            FROM (
              SELECT DISTINCT DATE(tr.data) as workoutDate
              FROM TreinoRealizado tr
              JOIN FichaTreino ft ON tr.id_ficha = ft.id
              WHERE ft.cpf_aluno = ? AND tr.completo = TRUE
            ) dates
          ) numbered
          GROUP BY DATE_SUB(workoutDate, INTERVAL rn DAY)
        ) streaks
        ) as longestStreak
    `, [studentCpf]),
    query<{ daysAgo: number }>(`
      SELECT DISTINCT DATEDIFF(CURDATE(), DATE(tr.data)) as daysAgo
      FROM TreinoRealizado tr
      JOIN FichaTreino ft ON tr.id_ficha = ft.id
      WHERE ft.cpf_aluno = ? AND tr.completo = TRUE
      ORDER BY daysAgo ASC
    `, [studentCpf]),
    queryOne<{ muscleGroup: string }>(`
      SELECT e.grupoMuscular as muscleGroup
      FROM RegistroExercicio re
      JOIN Exercicio e ON re.id_exercicio = e.id
      JOIN TreinoRealizado tr ON re.id_treinoRealizado = tr.id
      JOIN FichaTreino ft ON tr.id_ficha = ft.id
      WHERE ft.cpf_aluno = ? AND tr.completo = TRUE
      GROUP BY e.grupoMuscular
      ORDER BY COUNT(*) DESC
      LIMIT 1
    `, [studentCpf]),
  ]);

  const workoutDays = new Set(recentWorkoutDates.map(({ daysAgo }) => daysAgo));
  let currentStreak = 0;
  let nextDay = workoutDays.has(0) ? 0 : workoutDays.has(1) ? 1 : null;
  while (nextDay !== null && workoutDays.has(nextDay)) {
    currentStreak += 1;
    nextDay += 1;
  }

  
  const weeklyProgress = await query<WeeklyProgress>(`
    SELECT
      CONCAT(YEAR(tr.data), '-W', LPAD(WEEK(tr.data, 3), 2, '0')) as week,
      COUNT(DISTINCT CASE WHEN tr.completo = TRUE THEN tr.id END) as workoutsCompleted,
      COUNT(DISTINCT tr.id) as workoutsPlanned,
      COALESCE(SUM(re.cargaUsadaKg * re.series * CASE
        WHEN re.repeticoes REGEXP '^[0-9]+$' THEN CAST(re.repeticoes AS UNSIGNED)
        ELSE 0
      END), 0) as volume
    FROM TreinoRealizado tr
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    LEFT JOIN RegistroExercicio re ON re.id_treinoRealizado = tr.id
    WHERE ft.cpf_aluno = ? AND tr.data >= DATE_SUB(CURDATE(), INTERVAL 12 WEEK)
    GROUP BY week
    ORDER BY week DESC
  `, [studentCpf]);

  
  const monthlyVolume = await query<MonthlyVolume>(`
    SELECT
      DATE_FORMAT(tr.data, '%Y-%m') as month,
      COALESCE(SUM(re.cargaUsadaKg * re.series * CASE
        WHEN re.repeticoes REGEXP '^[0-9]+$' THEN CAST(re.repeticoes AS UNSIGNED)
        ELSE 0
      END), 0) as volume,
      COUNT(DISTINCT tr.id) as workouts
    FROM TreinoRealizado tr
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    LEFT JOIN RegistroExercicio re ON re.id_treinoRealizado = tr.id
    WHERE ft.cpf_aluno = ? AND tr.data >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
    GROUP BY month
    ORDER BY month DESC
  `, [studentCpf]);

  return {
    totalWorkouts: workoutStats?.total || 0,
    completedWorkouts: workoutStats?.completed || 0,
    totalVolume: volumeStats?.totalVolume || 0,
    currentStreak,
    longestStreak: streakStats?.longestStreak || 0,
    favoriteMuscleGroup: muscleGroupStats?.muscleGroup || 'N/A',
    completionRate: workoutStats?.rate || 0,
    weeklyProgress,
    monthlyVolume,
  };
}

export async function getExerciseProgress(studentCpf: string, exerciseId?: number): Promise<ExerciseProgress[]> {
  let whereClause = 'WHERE ft.cpf_aluno = ? AND tr.completo = TRUE';
  const params: unknown[] = [studentCpf];

  if (exerciseId) {
    whereClause += ' AND re.id_exercicio = ?';
    params.push(exerciseId);
  }

  const exercises = await query<ExerciseProgress>(`
    SELECT
      re.id_exercicio as exerciseId,
      e.nome as exerciseName,
      e.grupoMuscular as muscleGroup,
      MAX(re.cargaUsadaKg) as currentMax,
      COUNT(DISTINCT tr.data) as sessions,
      SUM(re.cargaUsadaKg * re.series * CASE
        WHEN re.repeticoes REGEXP '^[0-9]+$' THEN CAST(re.repeticoes AS UNSIGNED)
        ELSE 0
      END) as totalVolume
    FROM RegistroExercicio re
    JOIN Exercicio e ON re.id_exercicio = e.id
    JOIN TreinoRealizado tr ON re.id_treinoRealizado = tr.id
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    ${whereClause}
    GROUP BY re.id_exercicio, e.nome, e.grupoMuscular
    ORDER BY sessions DESC
  `, params);

  
  for (const ex of exercises) {
    ex.history = await query<ExerciseProgressPoint>(`
      SELECT
        DATE(tr.data) as date,
        SUM(re.cargaUsadaKg * re.series * CASE
          WHEN re.repeticoes REGEXP '^[0-9]+$' THEN CAST(re.repeticoes AS UNSIGNED)
          ELSE 0
        END) as volume,
        MAX(re.cargaUsadaKg) as maxWeight,
        SUM(CASE
          WHEN re.repeticoes REGEXP '^[0-9]+$' THEN CAST(re.repeticoes AS UNSIGNED)
          ELSE 0
        END) as totalReps,
        SUM(re.series) as sets
      FROM RegistroExercicio re
      JOIN TreinoRealizado tr ON re.id_treinoRealizado = tr.id
      JOIN FichaTreino ft ON tr.id_ficha = ft.id
      WHERE ft.cpf_aluno = ? AND re.id_exercicio = ? AND tr.completo = TRUE
      GROUP BY DATE(tr.data)
      ORDER BY date DESC
      LIMIT 12
    `, [studentCpf, ex.exerciseId]);

    
    if (ex.history.length >= 2) {
      const first = ex.history[ex.history.length - 1];
      const last = ex.history[0];
      if (first.maxWeight > 0) {
        ex.progressRate = ((last.maxWeight - first.maxWeight) / first.maxWeight) * 100;
      }
    }
  }

  return exercises;
}



export interface StudentPayment {
  id: number;
  Vencimento: string | Date;
  Valor: number;
  Situacao: string;
  dataPagamento: string | Date | null;
  CPFAluno: string;
  idPlano: number;
  planName: string;
}

export async function getStudentPayments(studentCpf: string): Promise<StudentPayment[]> {
  return query<StudentPayment>(`
    SELECT m.*, pl.Nome as planName
    FROM Mensalidade m
    JOIN Plano pl ON m.idPlano = pl.id
    WHERE m.CPFAluno = ?
    ORDER BY m.Vencimento DESC
  `, [studentCpf]);
}

export async function getStudentCurrentPaymentStatus(studentCpf: string): Promise<{
  isBlocked: boolean;
  daysOverdue: number;
  nextPayment: StudentPayment | null;
  overduePayments: StudentPayment[];
  pendingPayments: StudentPayment[];
}> {
  const payments = await getStudentPayments(studentCpf);

  const overduePayments = payments.filter(p => p.Situacao === 'overdue' || p.Situacao === 'Atrasado');
  const pendingPayments = payments.filter(p => p.Situacao === 'pending' || p.Situacao === 'Pendente');
  const completedPayments = payments.filter(p => p.Situacao === 'completed' || p.Situacao === 'Pago');

  let isBlocked = false;
  let daysOverdue = 0;
  let nextPayment: StudentPayment | null = null;

  if (overduePayments.length > 0) {
    isBlocked = true;
    const mostOverdue = overduePayments[0];
    const dueDate = new Date(mostOverdue.Vencimento);
    const today = new Date();
    daysOverdue = Math.floor((today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
  }

  
  const upcomingPayments = [...overduePayments, ...pendingPayments]
    .sort((a, b) => new Date(a.Vencimento).getTime() - new Date(b.Vencimento).getTime());

  if (upcomingPayments.length > 0) {
    nextPayment = upcomingPayments[0];
  }

  return { isBlocked, daysOverdue, nextPayment, overduePayments, pendingPayments };
}



export async function getStudentDashboardStats(studentCpf: string): Promise<{
  totalWorkouts: number;
  completedWorkouts: number;
  currentStreak: number;
  currentSheet: StudentWorkoutSheet | null;
  upcomingSession: { date: string; sheetName: string } | null;
  paymentStatus: Awaited<ReturnType<typeof getStudentCurrentPaymentStatus>>;
}> {
  const [progress, sheets, paymentStatus] = await Promise.all([
    getStudentProgress(studentCpf),
    getActiveStudentWorkoutSheets(studentCpf),
    getStudentCurrentPaymentStatus(studentCpf),
  ]);

  
  const currentSheet = sheets.length > 0 ? sheets[0] : null;

  
  const upcoming = await queryOne<{ date: string; sheetName: string }>(`
    SELECT tr.data as date, ft.id as sheetName
    FROM TreinoRealizado tr
    JOIN FichaTreino ft ON tr.id_ficha = ft.id
    WHERE ft.cpf_aluno = ? AND tr.completo = FALSE AND tr.data >= CURDATE()
    ORDER BY tr.data ASC
    LIMIT 1
  `, [studentCpf]);

  return {
    totalWorkouts: progress.totalWorkouts,
    completedWorkouts: progress.completedWorkouts,
    currentStreak: progress.currentStreak,
    currentSheet,
    upcomingSession: upcoming || null,
    paymentStatus,
  };
}
