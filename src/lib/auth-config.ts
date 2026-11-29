
export function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'JWT_SECRET environment variable is required in production. ' +
        'Please set a strong random secret (at least 32 characters).'
      );
    }
    
    
    console.warn(
      '⚠️  JWT_SECRET not set. Using development fallback. ' +
      'Set JWT_SECRET in .env for production!'
    );
  }

  const effectiveSecret = secret || 'dev-secret-change-in-production-min-32-chars-long';
  
  return new TextEncoder().encode(effectiveSecret);
}


export function getJwtExpiry(): { access: string; refresh: string } {
  return {
    access: process.env.JWT_ACCESS_EXPIRY || '7d',
    refresh: process.env.JWT_REFRESH_EXPIRY || '30d',
  };
}


export const mockUsers = [
  { id: '1', email: 'admin@fitcontrol.com', name: 'Admin User', role: 'admin' as const, password: '123456' },
  { id: '2', email: 'prof@fitcontrol.com', name: 'Professor User', role: 'professor' as const, password: '123456' },
  { id: '3', email: 'aluno@fitcontrol.com', name: 'Aluno User', role: 'student' as const, password: '123456' },
];


export const mockUsersWithCpf = [
  { id: '1', email: 'admin@fitcontrol.com', name: 'Admin User', role: 'admin' as const, cpf: '11111111111' },
  { id: '2', email: 'prof@fitcontrol.com', name: 'Professor User', role: 'professor' as const, cpf: '22222222222' },
  { id: '3', email: 'aluno@fitcontrol.com', name: 'Aluno User', role: 'student' as const, cpf: '33333333333' },
];


export function findUserByCredentials(email: string, password: string) {
  return mockUsers.find((u) => u.email === email && u.password === password);
}


export function findUserById(id: string) {
  return mockUsers.find((u) => u.id === id);
}


export function findUserByEmail(email: string) {
  return [...mockUsers, ...mockUsersWithCpf].find((u) => u.email === email);
}


export function findUserByCpf(cpf: string) {
  return mockUsersWithCpf.find((u) => u.cpf === cpf);
}


export function getDefaultSignupRole(): 'student' {
  
  return 'student';
}