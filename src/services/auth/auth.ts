import { apiClient } from '@/services/api/client';
import { API_ENDPOINTS } from '@/services/api/endpoints';
import type { User, LoginCredentials, SignupData, AuthState } from '@/types/user';
import type { ApiResponse } from '@/types/api';

class AuthService {
  private state: AuthState = {
    user: null,
    isAuthenticated: false,
    isLoading: true,
  };

  private listeners: Set<(state: AuthState) => void> = new Set();

  getState(): AuthState {
    return this.state;
  }

  subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener(this.state));
  }

  private setState(partial: Partial<AuthState>): void {
    this.state = { ...this.state, ...partial };
    this.notify();
  }

  async initialize(): Promise<void> {
    try {
      const response = await apiClient.get<User>(API_ENDPOINTS.auth.me);
      if (response.data && !response.error) {
        this.setState({
          user: response.data,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        this.setState({ isLoading: false });
      }
    } catch {
      this.setState({ isLoading: false });
    }
  }

  async login(credentials: LoginCredentials): Promise<ApiResponse<User>> {
    this.setState({ isLoading: true });

    const response = await apiClient.post<User>(API_ENDPOINTS.auth.login, credentials);

    if (response.data && !response.error) {
      this.setState({
        user: response.data,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      this.setState({ isLoading: false });
    }

    return response;
  }

  async signup(data: SignupData): Promise<ApiResponse<User>> {
    this.setState({ isLoading: true });

    const response = await apiClient.post<User>(API_ENDPOINTS.auth.signup, data);

    if (response.data && !response.error) {
      this.setState({
        user: response.data,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      this.setState({ isLoading: false });
    }

    return response;
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post(API_ENDPOINTS.auth.logout);
    } finally {
      
      this.setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  }

  async refreshToken(): Promise<boolean> {
    const response = await apiClient.post<User>(API_ENDPOINTS.auth.refresh);
    if (response.data && !response.error) {
      this.setState({
        user: response.data,
        isAuthenticated: true,
      });
      return true;
    }
    return false;
  }

  hasRole(roles: string | string[]): boolean {
    if (!this.state.user) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(this.state.user.role);
  }
}

export const authService = new AuthService();
