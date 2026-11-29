'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/auth/auth';
import type { User, AuthState, UserRole } from '../types/user';

interface AuthContextType extends AuthState {
  login: (credentials: { email: string; password: string }) => Promise<{ data: User | null; error: { message: string } | null }>;
  signup: (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: UserRole;
    cpf: string;
    birthDate: string;
    sex: string;
    planId: string;
    planPrice?: number;
    planDurationDays?: number;
    terms: boolean;
  }) => Promise<{ data: User | null; error: { message: string } | null }>;
  logout: () => Promise<void>;
  hasRole: (roles: string | string[]) => boolean;
  refreshSession: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(authService.getState());

  useEffect(() => {
    const unsubscribe = authService.subscribe(setState);
    authService.initialize();
    return unsubscribe;
  }, []);

  const login = useCallback(async (credentials: { email: string; password: string }) => {
    return authService.login(credentials);
  }, []);

  const signup = useCallback(async (data: {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: UserRole;
    cpf: string;
    birthDate: string;
    sex: string;
    planId: string;
    planPrice?: number;
    planDurationDays?: number;
    terms: boolean;
  }) => {
    return authService.signup(data);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
  }, []);

  const hasRole = useCallback((roles: string | string[]) => {
    return authService.hasRole(roles);
  }, []);

  const refreshSession = useCallback(async () => {
    return authService.refreshToken();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        signup,
        logout,
        hasRole,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}