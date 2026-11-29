export * from './utils';
export * from './validations';
export * from './labels';
export * from './masks';
export * from './db';
export * from './auth-middleware';
// Note: auth-config and auth-db have conflicting function names (findUserBy*)
// Import directly from '@/lib/auth-config' or '@/lib/auth-db'
// Note: queries have conflicting function names across modules
// Import directly from '@/lib/queries/admin', '@/lib/queries/professor', '@/lib/queries/student'