import { apiClient } from '@/services/api/client';
import type { ApiResponse, PaginatedResponse, RequestConfig } from '@/types/api';

export interface RepositoryConfig {
  basePath: string;
}

export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, unknown>;
}

export abstract class BaseRepository<T, CreateDTO, UpdateDTO> {
  protected basePath: string;

  constructor(config: RepositoryConfig) {
    this.basePath = config.basePath;
  }

  protected buildQueryString(params: ListParams): string {
    const searchParams = new URLSearchParams();

    if (params.page) searchParams.set('page', params.page.toString());
    if (params.limit) searchParams.set('limit', params.limit.toString());
    if (params.search) searchParams.set('search', params.search);
    if (params.sortBy) searchParams.set('sortBy', params.sortBy);
    if (params.sortOrder) searchParams.set('sortOrder', params.sortOrder);
    if (params.filters) {
      Object.entries(params.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          searchParams.set(key, String(value));
        }
      });
    }

    return searchParams.toString();
  }

  async list(params: ListParams = {}, config?: RequestConfig): Promise<ApiResponse<PaginatedResponse<T>>> {
    const query = this.buildQueryString(params);
    const path = query ? `${this.basePath}?${query}` : this.basePath;
    return apiClient.get<PaginatedResponse<T>>(path, config);
  }

  async get(id: string, config?: RequestConfig): Promise<ApiResponse<T>> {
    return apiClient.get<T>(`${this.basePath}/${id}`, config);
  }

  async create(data: CreateDTO, config?: RequestConfig): Promise<ApiResponse<T>> {
    return apiClient.post<T>(this.basePath, data, config);
  }

  async update(id: string, data: UpdateDTO, config?: RequestConfig): Promise<ApiResponse<T>> {
    return apiClient.put<T>(`${this.basePath}/${id}`, data, config);
  }

  async patch(id: string, data: Partial<UpdateDTO>, config?: RequestConfig): Promise<ApiResponse<T>> {
    return apiClient.patch<T>(`${this.basePath}/${id}`, data, config);
  }

  async delete(id: string, config?: RequestConfig): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`${this.basePath}/${id}`, config);
  }
}