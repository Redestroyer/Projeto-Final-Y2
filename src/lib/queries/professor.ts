import { query, queryOne, execute, transaction } from '@/lib/db';
import mysql from 'mysql2/promise';



export interface DBExercise {
  id: number;
  nome: string;
  grupoMuscular: string;
  equipamento: string | null;
  nivel: string;
  descricaoExecucao: string | null;
  ativo: boolean;
}

export async function getExercises(search?: string, muscleGroup?: string, equipment?: string, difficulty?: string, page = 1, limit = 10): Promise<{ data: DBExercise[]; total: number }> {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE ativo = TRUE';
  const params: unknown[] = [];

  if (search) {
    whereClause += ' AND (nome LIKE ? OR descricaoExecucao LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm);
  }
  if (muscleGroup) {
    whereClause += ' AND grupoMuscular = ?';
    params.push(muscleGroup);
  }
  if (equipment) {
    whereClause += ' AND equipamento = ?';
    params.push(equipment);
  }
  if (difficulty) {
    whereClause += ' AND nivel = ?';
    params.push(difficulty);
  }

  const countSql = `SELECT COUNT(*) as total FROM Exercicio ${whereClause}`;
  const [{ total }] = await query<{ total: number }>(countSql, params);

  const dataSql = `SELECT * FROM Exercicio ${whereClause} ORDER BY nome ASC LIMIT ? OFFSET ?`;
  params.push(limit, offset);
  const data = await query<DBExercise>(dataSql, params);

  return { data, total };
}

export async function getExerciseById(id: number): Promise<DBExercise | null> {
  return queryOne<DBExercise>('SELECT * FROM Exercicio WHERE id = ?', [id]);
}

export async function createExercise(data: {
  name: string;
  description: string;
  muscleGroup: string;
  equipment: string;
  difficulty: string;
  instructions: string[];
}): Promise<number> {
  const result = await execute(
    `INSERT INTO Exercicio (nome, grupoMuscular, equipamento, nivel, descricaoExecucao, ativo) VALUES (?, ?, ?, ?, ?, TRUE)`,
    [data.name, data.muscleGroup, data.equipment, data.difficulty, data.instructions.join('\n')]
  );
  return result.insertId;
}

export async function updateExercise(id: number, data: Partial<{
  name: string;
  description: string;
  muscleGroup: string;
  equipment: string;
  difficulty: string;
  instructions: string[];
  isActive: boolean;
}>): Promise<void> {
  const updates: string[] = [];
  const params: unknown[] = [];

  if (data.name) { updates.push('nome = ?'); params.push(data.name); }
  if (data.description) { updates.push('descricaoExecucao = ?'); params.push(data.description); }
  if (data.muscleGroup) { updates.push('grupoMuscular = ?'); params.push(data.muscleGroup); }
  if (data.equipment) { updates.push('equipamento = ?'); params.push(data.equipment); }
  if (data.difficulty) { updates.push('nivel = ?'); params.push(data.difficulty); }
  if (data.instructions) { updates.push('descricaoExecucao = ?'); params.push(data.instructions.join('\n')); }
  if (data.isActive !== undefined) { updates.push('ativo = ?'); params.push(data.isActive); }

  if (updates.length > 0) {
    params.push(id);
    await execute(`UPDATE Exercicio SET ${updates.join(', ')} WHERE id = ?`, params);
  }
}

export async function deleteExercise(id: number): Promise<void> {
  await execute('DELETE FROM Exercicio WHERE id = ?', [id]);
}



export interface DBWorkoutSheet {
  id: number;
  Inicio: string | Date;
  validade: string | Date;
  ativa: boolean;
  cpf_professor: string;
  cpf_aluno: string;
}

export interface WorkoutSheetWithDetails extends DBWorkoutSheet {
  professorName: string;
  studentName: string;
  exercises: WorkoutSheetExercise[];
}

export interface WorkoutSheetExercise {
  id_ficha: number;
  id_exercicio: number;
  series: number;
  repeticoes: string;
  cargaKg: number | null;
  exerciseName: string;
  muscleGroup: string;
  equipment: string;
  order: number;
}

export async function getWorkoutSheets(professorCpf: string, search?: string, page = 1, limit = 10, studentCpf?: string): Promise<{ data: WorkoutSheetWithDetails[]; total: number }> {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE ft.cpf_professor = ?';
  const params: unknown[] = [professorCpf];

  if (search) {
    whereClause += ' AND (u.Nome LIKE ? OR ft.id LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm);
  }

  if (studentCpf) {
    whereClause += ' AND ft.cpf_aluno = ?';
    params.push(studentCpf.replace(/\D/g, ''));
  }

  const countSql = `
    SELECT COUNT(*) as total
    FROM FichaTreino ft
    JOIN Usuario u ON ft.cpf_aluno = u.CPF
    ${whereClause}
  `;
  const [{ total }] = await query<{ total: number }>(countSql, params);

  const dataSql = `
    SELECT
      ft.*, u.Nome as studentName,
      (SELECT p.Nome FROM Professor prof JOIN Usuario p ON prof.CPF = p.CPF WHERE prof.CPF = ft.cpf_professor) as professorName
    FROM FichaTreino ft
    JOIN Usuario u ON ft.cpf_aluno = u.CPF
    ${whereClause}
    ORDER BY ft.id DESC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);
  const sheets = await query<WorkoutSheetWithDetails>(dataSql, params);

  
  for (const sheet of sheets) {
    sheet.exercises = await getWorkoutSheetExercises(sheet.id);
  }

  return { data: sheets, total };
}

export async function getWorkoutSheetById(id: number): Promise<WorkoutSheetWithDetails | null> {
  const sheet = await queryOne<WorkoutSheetWithDetails>(`
    SELECT
      ft.*, u.Nome as studentName,
      (SELECT p.Nome FROM Professor prof JOIN Usuario p ON prof.CPF = p.CPF WHERE prof.CPF = ft.cpf_professor) as professorName
    FROM FichaTreino ft
    JOIN Usuario u ON ft.cpf_aluno = u.CPF
    WHERE ft.id = ?
  `, [id]);

  if (!sheet) return null;

  sheet.exercises = await getWorkoutSheetExercises(sheet.id);
  return sheet;
}

export async function getWorkoutSheetExercises(sheetId: number): Promise<WorkoutSheetExercise[]> {
  return query<WorkoutSheetExercise>(`
    SELECT
      fe.*, e.nome as exerciseName, e.grupoMuscular as muscleGroup, e.equipamento as equipment
    FROM FichaExercicio fe
    JOIN Exercicio e ON fe.id_exercicio = e.id
    WHERE fe.id_ficha = ?
    ORDER BY fe.id_exercicio
  `, [sheetId]);
}

export async function isStudentAssignedToProfessor(studentCpf: string, professorCpf: string): Promise<boolean> {
  const student = await queryOne<{ CPF: string }>(
    'SELECT CPF FROM Aluno WHERE CPF = ? AND CPFProfessor = ? AND Ativo = TRUE',
    [studentCpf.replace(/\\D/g, ''), professorCpf.replace(/\\D/g, '')]
  );
  return Boolean(student);
}

export async function createWorkoutSheet(data: {
  startDate: string;
  endDate: string;
  professorCpf: string;
  studentCpf: string;
  exercises: Omit<WorkoutSheetExercise, 'id_ficha' | 'exerciseName' | 'muscleGroup' | 'equipment' | 'order'>[];
}): Promise<number> {
  return await transaction(async (conn) => {
    const [result] = await conn.execute(
      `INSERT INTO FichaTreino (Inicio, validade, ativa, cpf_professor, cpf_aluno) VALUES (?, ?, TRUE, ?, ?)`,
      [data.startDate, data.endDate, data.professorCpf, data.studentCpf]
    );
    const sheetId = (result as mysql.ResultSetHeader).insertId;

    for (let i = 0; i < data.exercises.length; i++) {
      const ex = data.exercises[i];
      await conn.execute(
        `INSERT INTO FichaExercicio (id_ficha, id_exercicio, series, repeticoes, cargaKg) VALUES (?, ?, ?, ?, ?)`,
        [sheetId, ex.id_exercicio, ex.series, ex.repeticoes, ex.cargaKg || null]
      );
    }

    return sheetId;
  });
}

export async function updateWorkoutSheet(id: number, data: {
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
  exercises?: Omit<WorkoutSheetExercise, 'id_ficha' | 'exerciseName' | 'muscleGroup' | 'equipment' | 'order'>[];
}): Promise<void> {
  await transaction(async (conn) => {
    const updates: string[] = [];
    const params: unknown[] = [];

    if (data.startDate) { updates.push('Inicio = ?'); params.push(data.startDate); }
    if (data.endDate) { updates.push('validade = ?'); params.push(data.endDate); }
    if (data.isActive !== undefined) { updates.push('ativa = ?'); params.push(data.isActive); }

    if (updates.length > 0) {
      params.push(id);
      await conn.execute(`UPDATE FichaTreino SET ${updates.join(', ')} WHERE id = ?`, params as any[]);
    }

    if (data.exercises) {
      
      await conn.execute('DELETE FROM FichaExercicio WHERE id_ficha = ?', [id] as any[]);

      
      for (let i = 0; i < data.exercises.length; i++) {
        const ex = data.exercises[i];
        await conn.execute(
          `INSERT INTO FichaExercicio (id_ficha, id_exercicio, series, repeticoes, cargaKg) VALUES (?, ?, ?, ?, ?)`,
          [id, ex.id_exercicio, ex.series, ex.repeticoes, ex.cargaKg || null] as any[]
        );
      }
    }
  });
}

export async function deleteWorkoutSheet(id: number): Promise<void> {
  await transaction(async (conn) => {
    await conn.execute('DELETE FROM FichaExercicio WHERE id_ficha = ?', [id] as any[]);
    await conn.execute('DELETE FROM FichaTreino WHERE id = ?', [id] as any[]);
  });
}



export interface ProfessorStudent {
  CPF: string;
  Nome: string;
  Email: string;
  Telefone: string | null;
  dataNasc: string | Date;
  Sexo: string;
  Ativo: boolean;
  CPFProfessor: string | null;
  idPlano: number;
  planName: string | null;
  workoutSheetsCount: number;
  lastWorkout: string | null;
  workoutsThisMonth: number;
}

export async function getProfessorStudents(professorCpf: string, search?: string, page = 1, limit = 10): Promise<{ data: ProfessorStudent[]; total: number }> {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE a.CPFProfessor = ?';
  const params: unknown[] = [professorCpf];

  if (search) {
    whereClause += ' AND (u.Nome LIKE ? OR u.Email LIKE ? OR u.CPF LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  const countSql = `
    SELECT COUNT(*) as total
    FROM Aluno a
    JOIN Usuario u ON a.CPF = u.CPF
    ${whereClause}
  `;
  const [{ total }] = await query<{ total: number }>(countSql, params);

  const dataSql = `
    SELECT
      u.CPF, u.Nome, u.Email, u.Telefone, u.dataNasc, u.Sexo,
      a.Ativo, a.CPFProfessor, a.idPlano,
      pl.Nome as planName,
      (SELECT COUNT(*) FROM FichaTreino WHERE cpf_aluno = u.CPF AND ativa = TRUE) as workoutSheetsCount,
      (SELECT MAX(data) FROM TreinoRealizado tr JOIN FichaTreino ft ON tr.id_ficha = ft.id WHERE ft.cpf_aluno = u.CPF) as lastWorkout,
      (SELECT COUNT(*) FROM TreinoRealizado tr JOIN FichaTreino ft ON tr.id_ficha = ft.id WHERE ft.cpf_aluno = u.CPF AND MONTH(tr.data) = MONTH(CURDATE()) AND YEAR(tr.data) = YEAR(CURDATE())) as workoutsThisMonth
    FROM Aluno a
    JOIN Usuario u ON a.CPF = u.CPF
    LEFT JOIN Plano pl ON a.idPlano = pl.id
    ${whereClause}
    ORDER BY u.Nome ASC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);
  const data = await query<ProfessorStudent>(dataSql, params);

  return { data, total };
}

export async function getProfessorStudentDetail(studentCpf: string, professorCpf: string): Promise<ProfessorStudent | null> {
  const student = await queryOne<ProfessorStudent>(`
    SELECT
      u.CPF, u.Nome, u.Email, u.Telefone, u.dataNasc, u.Sexo,
      a.Ativo, a.CPFProfessor, a.idPlano,
      pl.Nome as planName,
      (SELECT COUNT(*) FROM FichaTreino WHERE cpf_aluno = u.CPF AND ativa = TRUE) as workoutSheetsCount,
      (SELECT MAX(data) FROM TreinoRealizado tr JOIN FichaTreino ft ON tr.id_ficha = ft.id WHERE ft.cpf_aluno = u.CPF) as lastWorkout,
      (SELECT COUNT(*) FROM TreinoRealizado tr JOIN FichaTreino ft ON tr.id_ficha = ft.id WHERE ft.cpf_aluno = u.CPF AND MONTH(tr.data) = MONTH(CURDATE()) AND YEAR(tr.data) = YEAR(CURDATE())) as workoutsThisMonth
    FROM Aluno a
    JOIN Usuario u ON a.CPF = u.CPF
    LEFT JOIN Plano pl ON a.idPlano = pl.id
    WHERE u.CPF = ? AND a.CPFProfessor = ?
  `, [studentCpf, professorCpf]);

  return student || null;
}

export async function getProfessorStats(professorCpf: string): Promise<{
  totalStudents: number;
  activeStudents: number;
  totalWorkoutSheets: number;
  totalExercises: number;
  workoutsToday: number;
  weeklyActivity: Array<{ label: string; value: number }>;
}> {
  const [students, activeStudents, workoutSheets, exercises, workoutsToday, weeklyRows] = await Promise.all([
    queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Aluno WHERE CPFProfessor = ?', [professorCpf]),
    queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Aluno WHERE CPFProfessor = ? AND Ativo = TRUE', [professorCpf]),
    queryOne<{ count: number }>('SELECT COUNT(*) as count FROM FichaTreino WHERE cpf_professor = ? AND ativa = TRUE', [professorCpf]),
    queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Exercicio WHERE ativo = TRUE'),
    queryOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM TreinoRealizado tr JOIN FichaTreino ft ON tr.id_ficha = ft.id WHERE ft.cpf_professor = ? AND DATE(tr.data) = CURDATE()',
      [professorCpf]
    ),
    query<{ weekday: number; value: number }>(
      `SELECT DAYOFWEEK(tr.data) as weekday, COUNT(DISTINCT tr.id) as value
       FROM TreinoRealizado tr
       JOIN FichaTreino ft ON tr.id_ficha = ft.id
       WHERE ft.cpf_professor = ? AND tr.data >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
       GROUP BY DAYOFWEEK(tr.data)`,
      [professorCpf]
    ),
  ]);

  const labels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const countsByDay = new Map(weeklyRows.map((row) => [row.weekday, Number(row.value)]));
  const now = new Date();
  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + index);
    const weekday = date.getDay() + 1;
    return { label: labels[weekday - 1], value: countsByDay.get(weekday) || 0 };
  });

  return {
    totalStudents: students?.count || 0,
    activeStudents: activeStudents?.count || 0,
    totalWorkoutSheets: workoutSheets?.count || 0,
    totalExercises: exercises?.count || 0,
    workoutsToday: workoutsToday?.count || 0,
    weeklyActivity,
  };
}



export async function getAttentionStudents(professorCpf: string): Promise<Array<{
  id: string;
  studentId: string;
  studentName: string;
  reason: string;
  actionLabel: string;
  actionHref: string;
  severity: 'danger' | 'warning' | 'info';
}>> {
  
  const expiredSheets = await query<{ cpf_aluno: string; studentName: string; type: string; endDate: string }>(`
    SELECT ft.cpf_aluno, u.Nome as studentName, ft.id, ft.validade as endDate
    FROM FichaTreino ft
    JOIN Usuario u ON ft.cpf_aluno = u.CPF
    WHERE ft.cpf_professor = ? AND ft.ativa = TRUE AND ft.validade < CURDATE()
  `, [professorCpf]);

  
  const inactiveStudents = await query<{ cpf_aluno: string; studentName: string; lastWorkout: string }>(`
    SELECT a.CPF as cpf_aluno, u.Nome as studentName, MAX(tr.data) as lastWorkout
    FROM Aluno a
    JOIN Usuario u ON a.CPF = u.CPF
    LEFT JOIN TreinoRealizado tr ON tr.id_ficha IN (SELECT id FROM FichaTreino WHERE cpf_aluno = a.CPF)
    WHERE a.CPFProfessor = ? AND a.Ativo = TRUE
    GROUP BY a.CPF, u.Nome
    HAVING lastWorkout IS NULL OR lastWorkout < DATE_SUB(CURDATE(), INTERVAL 7 DAY)
  `, [professorCpf]);

  
  const expiringSoon = await query<{ cpf_aluno: string; studentName: string; type: string; endDate: string }>(`
    SELECT ft.cpf_aluno, u.Nome as studentName, ft.id, ft.validade as endDate
    FROM FichaTreino ft
    JOIN Usuario u ON ft.cpf_aluno = u.CPF
    WHERE ft.cpf_professor = ? AND ft.ativa = TRUE AND ft.validade BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 3 DAY)
  `, [professorCpf]);

  const results = [];

  for (const sheet of expiredSheets) {
    results.push({
      id: `expired-${sheet.cpf_aluno}`,
      studentId: sheet.cpf_aluno,
      studentName: sheet.studentName,
      reason: `Ficha ${sheet.type} vencida`,
      actionLabel: 'Renovar ficha',
      actionHref: '/professor/workout-sheets/new',
      severity: 'danger' as const,
    });
  }

  for (const student of inactiveStudents) {
    results.push({
      id: `inactive-${student.cpf_aluno}`,
      studentId: student.cpf_aluno,
      studentName: student.studentName,
      reason: 'Sem treinar há 7+ dias',
      actionLabel: 'Acompanhar',
      actionHref: `/professor/students/${student.cpf_aluno}`,
      severity: 'warning' as const,
    });
  }

  for (const sheet of expiringSoon) {
    results.push({
      id: `expiring-${sheet.cpf_aluno}`,
      studentId: sheet.cpf_aluno,
      studentName: sheet.studentName,
      reason: `Ficha ${sheet.type} vence em 3 dias`,
      actionLabel: 'Criar ficha',
      actionHref: '/professor/workout-sheets/new',
      severity: 'info' as const,
    });
  }

  return results.slice(0, 10);
}

export async function getExpiringSheets(professorCpf: string): Promise<Array<{
  id: number;
  name: string;
  studentId: string;
  studentName: string;
  type: string;
  startDate: string;
  endDate: string;
  status: string;
  exercisesCount: number;
}>> {
  const sheets = await query<{
    id: number;
    name: string;
    studentId: string;
    studentName: string;
    type: string;
    startDate: string;
    endDate: string;
    status: string;
    exercisesCount: number;
  }>(`
    SELECT ft.id, ft.id as name, ft.cpf_aluno as studentId, u.Nome as studentName,
           'A' as type, ft.Inicio as startDate, ft.validade as endDate,
           CASE WHEN ft.ativa = TRUE AND ft.validade >= CURDATE() THEN 'active'
                WHEN ft.ativa = TRUE AND ft.validade < CURDATE() THEN 'expired'
                ELSE 'inactive' END as status,
           (SELECT COUNT(*) FROM FichaExercicio WHERE id_ficha = ft.id) as exercisesCount
    FROM FichaTreino ft
    JOIN Usuario u ON ft.cpf_aluno = u.CPF
    WHERE ft.cpf_professor = ? AND ft.validade >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
    ORDER BY ft.validade ASC
    LIMIT 10
  `, [professorCpf]);

  return sheets;
}
