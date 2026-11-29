import { query, queryOne, execute, transaction } from '@/lib/db';
import { getWorkoutSheetExercises, type WorkoutSheetExercise } from './professor';
import { DATE_MASK } from '@/lib/masks';



export interface DBProfessor {
  CPF: string;
  Nome: string;
  Email: string;
  Telefone: string | null;
  CREF: string;
  Especialidade: string | null;
  Ativo: boolean;
  dataNasc: string | Date;
  Sexo: string;
}

export interface ProfessorWithStats extends DBProfessor {
  studentsCount: number;
  workoutSheetsCount: number;
}

export async function getProfessors(search?: string, page = 1, limit = 10): Promise<{ data: ProfessorWithStats[]; total: number }> {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params: unknown[] = [];

  if (search) {
    whereClause += ' AND (u.Nome LIKE ? OR u.Email LIKE ? OR u.CPF LIKE ? OR p.CREF LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  const countSql = `
    SELECT COUNT(*) as total
    FROM Professor p
    JOIN Usuario u ON p.CPF = u.CPF
    ${whereClause}
  `;
  const [{ total }] = await query<{ total: number }>(countSql, params);

  const dataSql = `
    SELECT
      u.CPF, u.Nome, u.Email, u.Telefone, u.dataNasc, u.Sexo,
      p.CREF, p.Especialidade, p.Ativo,
      (SELECT COUNT(*) FROM Aluno WHERE CPFProfessor = u.CPF AND Ativo = TRUE) as studentsCount,
      (SELECT COUNT(*) FROM FichaTreino WHERE cpf_professor = u.CPF AND ativa = TRUE) as workoutSheetsCount
    FROM Professor p
    JOIN Usuario u ON p.CPF = u.CPF
    ${whereClause}
    ORDER BY u.Nome ASC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);
  const data = await query<ProfessorWithStats>(dataSql, params);

  return { data, total };
}

export async function getProfessorById(cpf: string): Promise<ProfessorWithStats | null> {
  const sql = `
    SELECT
      u.CPF, u.Nome, u.Email, u.Telefone, u.dataNasc, u.Sexo,
      p.CREF, p.Especialidade, p.Ativo,
      (SELECT COUNT(*) FROM Aluno WHERE CPFProfessor = u.CPF AND Ativo = TRUE) as studentsCount,
      (SELECT COUNT(*) FROM FichaTreino WHERE cpf_professor = u.CPF AND ativa = TRUE) as workoutSheetsCount
    FROM Professor p
    JOIN Usuario u ON p.CPF = u.CPF
    WHERE u.CPF = ?
  `;
  return queryOne<ProfessorWithStats>(sql, [cpf]);
}

export async function createProfessor(data: {
  name: string;
  cpf: string;
  birthDate: string;
  sex: string;
  phone: string;
  cref: string;
  specialty: string;
  email: string;
  password: string;
  isActive: boolean;
  bio?: string;
}): Promise<void> {
  
  if (!DATE_MASK.validateMySQLDate(data.birthDate)) {
    throw new Error('Data de nascimento inválida');
  }

  const { hashPassword } = await import('@/lib/auth-db');
  const hashedPassword = await hashPassword(data.password);
  const cleanedCpf = data.cpf.replace(/\D/g, '');

  
  await transaction(async (conn) => {
    await conn.execute(
      `INSERT INTO Usuario (CPF, Nome, dataNasc, Sexo, Email, Senha, Telefone) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [cleanedCpf, data.name, data.birthDate, data.sex, data.email, hashedPassword, data.phone]
    );

    await conn.execute(
      `INSERT INTO Professor (CPF, CREF, Especialidade, Ativo) VALUES (?, ?, ?, ?)`,
      [cleanedCpf, data.cref, data.specialty, data.isActive]
    );
  });
}

export async function updateProfessor(cpf: string, data: Partial<{
  name: string;
  phone: string;
  cref: string;
  specialty: string;
  email: string;
  password: string;
  isActive: boolean;
  bio: string;
}>): Promise<void> {
  const cleanedCpf = cpf.replace(/\D/g, '');
  const updates: string[] = [];
  const params: unknown[] = [];

  if (data.name) { updates.push('Nome = ?'); params.push(data.name); }
  if (data.phone) { updates.push('Telefone = ?'); params.push(data.phone); }
  if (data.email) { updates.push('Email = ?'); params.push(data.email); }
  if (data.password) {
    const { hashPassword } = await import('@/lib/auth-db');
    updates.push('Senha = ?');
    params.push(await hashPassword(data.password));
  }

  if (updates.length > 0) {
    params.push(cleanedCpf);
    await execute(`UPDATE Usuario SET ${updates.join(', ')} WHERE CPF = ?`, params);
  }

  const profUpdates: string[] = [];
  const profParams: unknown[] = [];
  if (data.cref) { profUpdates.push('CREF = ?'); profParams.push(data.cref); }
  if (data.specialty) { profUpdates.push('Especialidade = ?'); profParams.push(data.specialty); }
  if (data.isActive !== undefined) { profUpdates.push('Ativo = ?'); profParams.push(data.isActive); }

  if (profUpdates.length > 0) {
    profParams.push(cleanedCpf);
    await execute(`UPDATE Professor SET ${profUpdates.join(', ')} WHERE CPF = ?`, profParams);
  }
}

export async function deleteProfessor(cpf: string): Promise<void> {
  const cleanedCpf = cpf.replace(/\D/g, '');
  await execute('DELETE FROM Professor WHERE CPF = ?', [cleanedCpf]);
  await execute('DELETE FROM Usuario WHERE CPF = ?', [cleanedCpf]);
}



export interface DBStudent {
  CPF: string;
  Nome: string;
  Email: string;
  Telefone: string | null;
  dataNasc: string | Date;
  Sexo: string;
  Ativo: boolean;
  CPFProfessor: string | null;
  idPlano: number;
}

export interface StudentWithDetails extends DBStudent {
  professorName: string | null;
  planName: string | null;
  enrollmentDate: string | null;
  address: string | null;
  emergencyContact: string | null;
  medicalNotes: string | null;
  workoutSheetsCount: number;
}

export async function getStudents(search?: string, page = 1, limit = 10, professorId?: string, planId?: number): Promise<{ data: StudentWithDetails[]; total: number }> {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params: unknown[] = [];

  if (search) {
    whereClause += ' AND (u.Nome LIKE ? OR u.Email LIKE ? OR u.CPF LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  if (professorId) {
    whereClause += ' AND a.CPFProfessor = ?';
    params.push(professorId);
  }

  if (planId !== undefined) {
    whereClause += ' AND a.idPlano = ?';
    params.push(planId);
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
      p.Nome as professorName,
      pl.Nome as planName,
      (SELECT COUNT(*) FROM FichaTreino WHERE cpf_aluno = u.CPF AND ativa = TRUE) as workoutSheetsCount
    FROM Aluno a
    JOIN Usuario u ON a.CPF = u.CPF
    LEFT JOIN Professor prof ON a.CPFProfessor = prof.CPF
    LEFT JOIN Usuario p ON prof.CPF = p.CPF
    LEFT JOIN Plano pl ON a.idPlano = pl.id
    ${whereClause}
    ORDER BY u.Nome ASC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);
  const data = await query<StudentWithDetails>(dataSql, params);

  return { data, total };
}

export async function getStudentById(cpf: string): Promise<StudentWithDetails | null> {
  const sql = `
    SELECT
      u.CPF, u.Nome, u.Email, u.Telefone, u.dataNasc, u.Sexo,
      a.Ativo, a.CPFProfessor, a.idPlano,
      p.Nome as professorName,
      pl.Nome as planName,
      (SELECT COUNT(*) FROM FichaTreino WHERE cpf_aluno = u.CPF AND ativa = TRUE) as workoutSheetsCount
    FROM Aluno a
    JOIN Usuario u ON a.CPF = u.CPF
    LEFT JOIN Professor prof ON a.CPFProfessor = prof.CPF
    LEFT JOIN Usuario p ON prof.CPF = p.CPF
    LEFT JOIN Plano pl ON a.idPlano = pl.id
    WHERE u.CPF = ?
  `;
  return queryOne<StudentWithDetails>(sql, [cpf]);
}

export async function createStudent(data: {
  name: string;
  cpf: string;
  birthDate: string;
  sex: string;
  phone: string;
  email: string;
  planId: number;
  professorId: string;
  isActive: boolean;
  address?: string;
  emergencyContact?: string;
  medicalNotes?: string;
  password?: string;
}): Promise<void> {
  
  if (!DATE_MASK.validateMySQLDate(data.birthDate)) {
    throw new Error('Data de nascimento inválida');
  }

  const { hashPassword } = await import('@/lib/auth-db');
  const hashedPassword = await hashPassword(data.password || '123456');
  const cleanedCpf = data.cpf.replace(/\D/g, '');

  
  await transaction(async (conn) => {
    await conn.execute(
      `INSERT INTO Usuario (CPF, Nome, dataNasc, Sexo, Email, Senha, Telefone) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [cleanedCpf, data.name, data.birthDate, data.sex, data.email, hashedPassword, data.phone]
    );

    await conn.execute(
      `INSERT INTO Aluno (CPF, Ativo, CPFProfessor, idPlano) VALUES (?, ?, ?, ?)`,
      [cleanedCpf, data.isActive, data.professorId || null, data.planId]
    );
  });
}

export async function updateStudent(cpf: string, data: Partial<{
  name: string;
  phone: string;
  email: string;
  password: string;
  isActive: boolean;
  professorId: string;
  planId: number;
  address: string;
  emergencyContact: string;
  medicalNotes: string;
}>): Promise<void> {
  const cleanedCpf = cpf.replace(/\D/g, '');
  const updates: string[] = [];
  const params: unknown[] = [];

  if (data.name) { updates.push('Nome = ?'); params.push(data.name); }
  if (data.phone) { updates.push('Telefone = ?'); params.push(data.phone); }
  if (data.email) { updates.push('Email = ?'); params.push(data.email); }
  if (data.password) {
    const { hashPassword } = await import('@/lib/auth-db');
    updates.push('Senha = ?');
    params.push(await hashPassword(data.password));
  }

  if (updates.length > 0) {
    params.push(cleanedCpf);
    await execute(`UPDATE Usuario SET ${updates.join(', ')} WHERE CPF = ?`, params);
  }

  const studentUpdates: string[] = [];
  const studentParams: unknown[] = [];
  if (data.isActive !== undefined) { studentUpdates.push('Ativo = ?'); studentParams.push(data.isActive); }
  if (data.professorId !== undefined) { studentUpdates.push('CPFProfessor = ?'); studentParams.push(data.professorId || null); }
  if (data.planId !== undefined) { studentUpdates.push('idPlano = ?'); studentParams.push(data.planId); }

  if (studentUpdates.length > 0) {
    studentParams.push(cleanedCpf);
    await execute(`UPDATE Aluno SET ${studentUpdates.join(', ')} WHERE CPF = ?`, studentParams);
  }
}

export async function deleteStudent(cpf: string): Promise<void> {
  const cleanedCpf = cpf.replace(/\D/g, '');
  await execute('DELETE FROM Aluno WHERE CPF = ?', [cleanedCpf]);
  await execute('DELETE FROM Usuario WHERE CPF = ?', [cleanedCpf]);
}



export interface DBPlan {
  id: number;
  Nome: string;
  DuracaoMeses: number;
  Valor: number;
  DiaVencimento: number;
  Cobranca: string | null;
  Ativo: boolean;
}

export async function getPlans(search?: string, page = 1, limit = 10): Promise<{ data: DBPlan[]; total: number }> {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params: unknown[] = [];

  if (search) {
    whereClause += ' AND (Nome LIKE ?)';
    params.push(`%${search}%`);
  }

  const countSql = `SELECT COUNT(*) as total FROM Plano ${whereClause}`;
  const [{ total }] = await query<{ total: number }>(countSql, params);

  const dataSql = `SELECT * FROM Plano ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);
  const data = await query<DBPlan>(dataSql, params);

  return { data, total };
}

export async function getPlanById(id: number): Promise<DBPlan | null> {
  return queryOne<DBPlan>('SELECT * FROM Plano WHERE id = ?', [id]);
}

export async function createPlan(data: {
  name: string;
  durationMonths: number;
  price: number;
  dueDay: number;
  billingType: string;
  description: string;
  isActive: boolean;
}): Promise<number> {
  const result = await execute(
    `INSERT INTO Plano (Nome, DuracaoMeses, Valor, DiaVencimento, Cobranca, Ativo) VALUES (?, ?, ?, ?, ?, ?)`,
    [data.name, data.durationMonths, data.price, data.dueDay, data.billingType, data.isActive]
  );
  return result.insertId;
}

export async function updatePlan(id: number, data: Partial<{
  name: string;
  durationMonths: number;
  price: number;
  dueDay: number;
  billingType: string;
  description: string;
  isActive: boolean;
}>): Promise<void> {
  const updates: string[] = [];
  const params: unknown[] = [];

  if (data.name) { updates.push('Nome = ?'); params.push(data.name); }
  if (data.durationMonths) { updates.push('DuracaoMeses = ?'); params.push(data.durationMonths); }
  if (data.price) { updates.push('Valor = ?'); params.push(data.price); }
  if (data.dueDay) { updates.push('DiaVencimento = ?'); params.push(data.dueDay); }
  if (data.billingType) { updates.push('Cobranca = ?'); params.push(data.billingType); }
  if (data.isActive !== undefined) { updates.push('Ativo = ?'); params.push(data.isActive); }

  if (updates.length > 0) {
    params.push(id);
    await execute(`UPDATE Plano SET ${updates.join(', ')} WHERE id = ?`, params);
  }
}

export async function deletePlan(id: number): Promise<void> {
  await execute('DELETE FROM Plano WHERE id = ?', [id]);
}



export interface DBPayment {
  id: number;
  Vencimento: string | Date;
  Valor: number;
  Situacao: string;
  dataPagamento: string | Date | null;
  CPFAluno: string;
  idPlano: number;
}

export interface PaymentWithDetails extends DBPayment {
  studentName: string;
  planName: string;
}

export async function getPayments(search?: string, status?: string, page = 1, limit = 10, studentId?: string): Promise<{ data: PaymentWithDetails[]; total: number }> {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params: unknown[] = [];

  if (search) {
    whereClause += ' AND (u.Nome LIKE ? OR u.CPF LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm);
  }

  if (status && status !== 'all') {
    whereClause += ' AND m.Situacao = ?';
    params.push(status);
  }

  if (studentId) {
    whereClause += ' AND m.CPFAluno = ?';
    params.push(studentId.replace(/\D/g, ''));
  }

  const countSql = `
    SELECT COUNT(*) as total
    FROM Mensalidade m
    JOIN Aluno a ON m.CPFAluno = a.CPF
    JOIN Usuario u ON a.CPF = u.CPF
    ${whereClause}
  `;
  const [{ total }] = await query<{ total: number }>(countSql, params);

  const dataSql = `
    SELECT
      m.*, u.Nome as studentName, pl.Nome as planName
    FROM Mensalidade m
    JOIN Aluno a ON m.CPFAluno = a.CPF
    JOIN Usuario u ON a.CPF = u.CPF
    JOIN Plano pl ON m.idPlano = pl.id
    ${whereClause}
    ORDER BY m.Vencimento DESC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);
  const data = await query<PaymentWithDetails>(dataSql, params);

  return { data, total };
}

export async function createPayment(data: {
  studentId: string;
  planId: number;
  amount: number;
  status: string;
  paymentMethod: string;
  dueDate: string;
  paidAt?: string;
}): Promise<number> {
  const result = await execute(
    `INSERT INTO Mensalidade (Vencimento, Valor, Situacao, dataPagamento, CPFAluno, idPlano, paymentMethod) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [data.dueDate, data.amount, data.status, data.paidAt || null, data.studentId, data.planId, data.paymentMethod]
  );
  return result.insertId;
}

export async function updatePayment(id: number, data: {
  status: 'completed' | 'pending' | 'overdue';
  paymentMethod?: string;
  paidAt?: string | null;
}): Promise<boolean> {
  const current = await queryOne<{ id: number; paymentMethod: string | null }>(
    'SELECT id, paymentMethod FROM Mensalidade WHERE id = ?',
    [id]
  );
  if (!current) return false;

  const paymentMethod = data.paymentMethod ?? current.paymentMethod;
  const paidAt = data.status === 'completed' ? data.paidAt ?? new Date().toISOString().slice(0, 10) : null;
  await execute(
    'UPDATE Mensalidade SET Situacao = ?, paymentMethod = ?, dataPagamento = ? WHERE id = ?',
    [data.status, paymentMethod, paidAt, id]
  );
  return true;
}

export async function generateCurrentMonthPayments(): Promise<number> {
  const result = await execute(`
    INSERT INTO Mensalidade (Vencimento, Valor, Situacao, dataPagamento, CPFAluno, idPlano)
    SELECT
      STR_TO_DATE(CONCAT(YEAR(CURDATE()), '-', LPAD(MONTH(CURDATE()), 2, '0'), '-',
        LPAD(LEAST(pl.DiaVencimento, DAY(LAST_DAY(CURDATE()))), 2, '0')), '%Y-%m-%d'),
      pl.Valor,
      CASE
        WHEN STR_TO_DATE(CONCAT(YEAR(CURDATE()), '-', LPAD(MONTH(CURDATE()), 2, '0'), '-',
          LPAD(LEAST(pl.DiaVencimento, DAY(LAST_DAY(CURDATE()))), 2, '0')), '%Y-%m-%d') < CURDATE()
        THEN 'overdue' ELSE 'pending'
      END,
      NULL,
      a.CPF,
      pl.id
    FROM Aluno a
    JOIN Plano pl ON pl.id = a.idPlano
    WHERE a.Ativo = TRUE
      AND pl.Cobranca = 'monthly'
      AND NOT EXISTS (
        SELECT 1 FROM Mensalidade m
        WHERE m.CPFAluno = a.CPF AND m.idPlano = pl.id
          AND YEAR(m.Vencimento) = YEAR(CURDATE())
          AND MONTH(m.Vencimento) = MONTH(CURDATE())
      )
  `);
  return result.affectedRows;
}



export interface AdminStats {
  totalProfessors: number;
  totalStudents: number;
  totalPlans: number;
  totalRevenue: number;
  activeStudents: number;
  pendingPayments: number;
}



export interface AdminWorkoutSheet {
  id: number;
  Inicio: string | Date;
  validade: string | Date;
  ativa: boolean;
  cpf_professor: string;
  cpf_aluno: string;
  professorName: string;
  studentName: string;
  exercisesCount: number;
  exercises?: WorkoutSheetExercise[];
}

export async function getAdminWorkoutSheets(search?: string, page = 1, limit = 10, professorId?: string, studentId?: string): Promise<{ data: AdminWorkoutSheet[]; total: number }> {
  const offset = (page - 1) * limit;
  let whereClause = 'WHERE 1=1';
  const params: unknown[] = [];

  if (search) {
    whereClause += ' AND (u.Nome LIKE ? OR ft.id LIKE ? OR p.Nome LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  if (professorId) {
    whereClause += ' AND ft.cpf_professor = ?';
    params.push(professorId);
  }

  if (studentId) {
    whereClause += ' AND ft.cpf_aluno = ?';
    params.push(studentId.replace(/\D/g, ''));
  }

  const countSql = `
    SELECT COUNT(*) as total
    FROM FichaTreino ft
    JOIN Usuario u ON ft.cpf_aluno = u.CPF
    JOIN Usuario p ON ft.cpf_professor = p.CPF
    ${whereClause}
  `;
  const [{ total }] = await query<{ total: number }>(countSql, params);

  const dataSql = `
    SELECT
      ft.*, u.Nome as studentName, p.Nome as professorName,
      (SELECT COUNT(*) FROM FichaExercicio WHERE id_ficha = ft.id) as exercisesCount
    FROM FichaTreino ft
    JOIN Usuario u ON ft.cpf_aluno = u.CPF
    JOIN Usuario p ON ft.cpf_professor = p.CPF
    ${whereClause}
    ORDER BY ft.id DESC
    LIMIT ? OFFSET ?
  `;
  params.push(limit, offset);
  const data = await query<AdminWorkoutSheet>(dataSql, params);

  return { data, total };
}

export async function getAdminWorkoutSheetById(id: number): Promise<AdminWorkoutSheet | null> {
  const sheet = await queryOne<AdminWorkoutSheet>(`
    SELECT
      ft.*, u.Nome as studentName, p.Nome as professorName,
      (SELECT COUNT(*) FROM FichaExercicio WHERE id_ficha = ft.id) as exercisesCount
    FROM FichaTreino ft
    JOIN Usuario u ON ft.cpf_aluno = u.CPF
    JOIN Usuario p ON ft.cpf_professor = p.CPF
    WHERE ft.id = ?
  `, [id]);

  if (!sheet) return null;

  sheet.exercises = await getWorkoutSheetExercises(sheet.id);
  return sheet;
}

export async function createAdminWorkoutSheet(data: {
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
    const sheetId = (result as { insertId: number }).insertId;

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

export async function updateAdminWorkoutSheet(id: number, data: {
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
  professorCpf?: string;
  studentCpf?: string;
  exercises?: Omit<WorkoutSheetExercise, 'id_ficha' | 'exerciseName' | 'muscleGroup' | 'equipment' | 'order'>[];
}): Promise<void> {
  await transaction(async (conn) => {
    const updates: string[] = [];
    const params: unknown[] = [];

    if (data.startDate) { updates.push('Inicio = ?'); params.push(data.startDate); }
    if (data.endDate) { updates.push('validade = ?'); params.push(data.endDate); }
    if (data.isActive !== undefined) { updates.push('ativa = ?'); params.push(data.isActive); }
    if (data.professorCpf) { updates.push('cpf_professor = ?'); params.push(data.professorCpf); }
    if (data.studentCpf) { updates.push('cpf_aluno = ?'); params.push(data.studentCpf); }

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

export async function getAdminStats(): Promise<AdminStats> {
  const [professors, students, plans, revenue, activeStudents, pendingPayments] = await Promise.all([
    queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Professor WHERE Ativo = TRUE'),
    queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Aluno WHERE Ativo = TRUE'),
    queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Plano WHERE Ativo = TRUE'),
    queryOne<{ total: number }>('SELECT COALESCE(SUM(Valor), 0) as total FROM Mensalidade WHERE Situacao = "completed"'),
    queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Aluno WHERE Ativo = TRUE'),
    queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Mensalidade WHERE Situacao = "pending"'),
  ]);

  return {
    totalProfessors: professors?.count || 0,
    totalStudents: students?.count || 0,
    totalPlans: plans?.count || 0,
    totalRevenue: revenue?.total || 0,
    activeStudents: activeStudents?.count || 0,
    pendingPayments: pendingPayments?.count || 0,
  };
}



export interface StudentFrequency {
  studentName: string;
  totalWorkouts: number;
  completedWorkouts: number;
  percentage: number;
}

export interface ExerciseUsage {
  exerciseName: string;
  usageCount: number;
}

export async function getStudentFrequency(): Promise<StudentFrequency[]> {
  const rows = await query<Omit<StudentFrequency, 'percentage'> & { percentage: number | string }>(`
    SELECT
      u.Nome as studentName,
      COUNT(DISTINCT tr.id) as totalWorkouts,
      COUNT(DISTINCT CASE WHEN tr.completo = TRUE THEN tr.id END) as completedWorkouts,
      ROUND(
        COUNT(DISTINCT CASE WHEN tr.completo = TRUE THEN tr.id END) / COUNT(DISTINCT tr.id) * 100,
        1
      ) as percentage
    FROM Aluno a
    JOIN Usuario u ON a.CPF = u.CPF
    LEFT JOIN FichaTreino ft ON ft.cpf_aluno = a.CPF AND ft.ativa = TRUE
    LEFT JOIN TreinoRealizado tr
      ON tr.id_ficha = ft.id
      AND tr.data >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
      AND tr.data < DATE_ADD(LAST_DAY(CURDATE()), INTERVAL 1 DAY)
    WHERE a.Ativo = TRUE
    GROUP BY u.CPF, u.Nome
    HAVING totalWorkouts > 0
    ORDER BY percentage DESC
  `);

  return rows.map((row) => ({ ...row, percentage: Number(row.percentage) }));
}

export async function getExerciseUsage(): Promise<ExerciseUsage[]> {
  return query<ExerciseUsage>(`
    SELECT
      e.nome as exerciseName,
      COUNT(DISTINCT fe.id_ficha) as usageCount
    FROM Exercicio e
    JOIN FichaExercicio fe ON fe.id_exercicio = e.id
    JOIN FichaTreino ft ON ft.id = fe.id_ficha
    WHERE ft.ativa = TRUE
    GROUP BY e.id, e.nome
    ORDER BY usageCount DESC
    LIMIT 20
  `);
}
