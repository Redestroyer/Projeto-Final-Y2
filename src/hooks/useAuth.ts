'use client';

import { useContext } from 'react';
import { useAuthContext } from '../context/AuthContext';
import type { LoginCredentials, SignupData, User } from '../types/user';

export function useAuth() {
  const context = useAuthContext();

  const login = async (credentials: LoginCredentials) => {
    return context.login(credentials);
  };

  const signup = async (data: SignupData) => {
    return context.signup(data);
  };

  const logout = async () => {
    await context.logout();
  };

  const hasRole = (roles: string | string[]) => {
    return context.hasRole(roles);
  };

  return {
    user: context.user,
    isAuthenticated: context.isAuthenticated,
    isLoading: context.isLoading,
    login,
    signup,
    logout,
    hasRole,
  };
}

export function useRequireAuth(allowedRoles?: string[]) {
  const { user, isAuthenticated, isLoading, hasRole } = useAuth();

  const isAuthorized = allowedRoles ? hasRole(allowedRoles) : isAuthenticated;

  return {
    user,
    isAuthenticated,
    isLoading,
    isAuthorized,
    hasRole,
  };
}