import { queryOne, execute, transaction } from '@/lib/db';
import bcrypt from 'bcryptjs';
import argon2 from 'argon2';





export interface DBUser {
  CPF: string;
  Nome: string;
  dataNasc: string | Date;
  Sexo: string;
  Email: string;
  Senha: string | null;
  Telefone: string | null;
}

export interface DBAdmin extends DBUser {
  role: 'admin';
}

export interface DBProfessor extends DBUser {
  role: 'professor';
  CREF: string;
  Especialidade: string | null;
  Ativo: boolean;
}

export interface DBStudent extends DBUser {
  role: 'student';
  Ativo: boolean;
  CPFProfessor: string | null;
  idPlano: number;
}


export async function verifyPassword(plainPassword: string, hashedPassword: string | null): Promise<boolean> {
  
  if (!hashedPassword || hashedPassword.length === 0) {
    return false;
  }

  
  if (hashedPassword.startsWith('$2')) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  
  
  if (hashedPassword.startsWith('$argon2id$') || hashedPassword.startsWith('$argon2i$')) {
    try {
      
      const parts = hashedPassword.split('$');
      if (parts.length >= 4) {
        const paramsPart = parts[3]; 
        const params: Record<string, number> = {};
        paramsPart.split(',').forEach(param => {
          const [key, value] = param.split('=');
          if (key && value) {
            params[key] = parseInt(value, 10);
          }
        });

        
        const verifyOptions: Record<string, number> = {};
        if (params.m) verifyOptions.memoryCost = params.m;
        if (params.t) verifyOptions.timeCost = params.t;
        if (params.p) verifyOptions.parallelism = params.p;

        return await argon2.verify(hashedPassword, plainPassword, verifyOptions);
      }
      
      return await argon2.verify(hashedPassword, plainPassword);
    } catch {
      
      
      return false;
    }
  }

  
  return false;
}


export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function findUserByEmail(email: string): Promise<DBUser | null> {
  const user = await queryOne<DBUser>('SELECT CPF, Nome, dataNasc, Sexo, Email, senha as Senha, Telefone FROM Usuario WHERE Email = ?', [email]);
  return user || null;
}

export async function findUserByCpf(cpf: string): Promise<DBUser | null> {
  const cleanedCpf = cpf.replace(/\D/g, '');
  const user = await queryOne<DBUser>('SELECT CPF, Nome, dataNasc, Sexo, Email, senha as Senha, Telefone FROM Usuario WHERE CPF = ?', [cleanedCpf]);
  return user || null;
}

export async function findUserByCredentials(email: string, password: string): Promise<{ id: string; email: string; name: string; role: 'admin' | 'professor' | 'student' } | null> {
  const user = await findUserByEmail(email);
  if (!user) return null;

  const isValid = await verifyPassword(password, user.Senha);
  if (!isValid) return null;

  
  const admin = await queryOne<{ CPF: string }>('SELECT CPF FROM Administrador WHERE CPF = ?', [user.CPF]);
  if (admin) {
    return { id: user.CPF, email: user.Email, name: user.Nome, role: 'admin' };
  }

  const professor = await queryOne<{ CPF: string }>('SELECT CPF FROM Professor WHERE CPF = ? AND Ativo = TRUE', [user.CPF]);
  if (professor) {
    return { id: user.CPF, email: user.Email, name: user.Nome, role: 'professor' };
  }

  const student = await queryOne<{ CPF: string }>('SELECT CPF FROM Aluno WHERE CPF = ? AND Ativo = TRUE', [user.CPF]);
  if (student) {
    return { id: user.CPF, email: user.Email, name: user.Nome, role: 'student' };
  }

  return null;
}

export async function findUserById(cpf: string): Promise<{ id: string; email: string; name: string; role: 'admin' | 'professor' | 'student' } | null> {
  const user = await queryOne<DBUser>('SELECT CPF, Nome, dataNasc, Sexo, Email, senha as Senha, Telefone FROM Usuario WHERE CPF = ?', [cpf]);
  if (!user) return null;

  const admin = await queryOne<{ CPF: string }>('SELECT CPF FROM Administrador WHERE CPF = ?', [cpf]);
  if (admin) {
    return { id: user.CPF, email: user.Email, name: user.Nome, role: 'admin' };
  }

  const professor = await queryOne<{ CPF: string }>('SELECT CPF FROM Professor WHERE CPF = ? AND Ativo = TRUE', [cpf]);
  if (professor) {
    return { id: user.CPF, email: user.Email, name: user.Nome, role: 'professor' };
  }

  const student = await queryOne<{ CPF: string }>('SELECT CPF FROM Aluno WHERE CPF = ? AND Ativo = TRUE', [cpf]);
  if (student) {
    return { id: user.CPF, email: user.Email, name: user.Nome, role: 'student' };
  }

  return null;
}

export async function createStudentUser(data: {
  name: string;
  email: string;
  password: string;
  cpf: string;
  birthDate: string;
  sex: string;
  planId: number;
}): Promise<{ id: string; email: string; name: string; role: 'student' }> {
  const hashedPassword = await hashPassword(data.password);
  const cleanedCpf = data.cpf.replace(/\D/g, '');

  
  await transaction(async (conn) => {
    await conn.execute(
      `INSERT INTO Usuario (CPF, Nome, dataNasc, Sexo, Email, Senha) VALUES (?, ?, ?, ?, ?, ?)`,
      [cleanedCpf, data.name, data.birthDate, data.sex, data.email, hashedPassword]
    );

    await conn.execute(
      `INSERT INTO Aluno (CPF, idPlano, Ativo) VALUES (?, ?, TRUE)`,
      [cleanedCpf, data.planId]
    );
  });

  return { id: cleanedCpf, email: data.email, name: data.name, role: 'student' };
}

export async function emailExists(email: string): Promise<boolean> {
  const user = await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Usuario WHERE Email = ?', [email]);
  return (user?.count || 0) > 0;
}

export async function cpfExists(cpf: string): Promise<boolean> {
  const cleanedCpf = cpf.replace(/\D/g, '');
  const user = await queryOne<{ count: number }>('SELECT COUNT(*) as count FROM Usuario WHERE CPF = ?', [cleanedCpf]);
  return (user?.count || 0) > 0;
}