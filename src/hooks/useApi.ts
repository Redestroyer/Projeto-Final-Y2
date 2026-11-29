'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { ApiResponse, ApiError, RequestConfig } from '../types/api';

interface UseApiState<T> {
  data: T | null;
  error: ApiError | null;
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
}

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: ApiError) => void;
  immediate?: boolean;
}

export function useApi<T>(
  apiCall: (config?: RequestConfig) => Promise<ApiResponse<T>>,
  options: UseApiOptions<T> = {}
) {
  const { onSuccess, onError, immediate = false } = options;

  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    error: null,
    isLoading: immediate,
    isError: false,
    isSuccess: false,
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  const execute = useCallback(
    async (config?: RequestConfig) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      setState((prev) => ({ ...prev, isLoading: true, isError: false, isSuccess: false }));

      try {
        const response = await apiCall({ ...config, signal });

        if (response.error) {
          setState({
            data: null,
            error: response.error,
            isLoading: false,
            isError: true,
            isSuccess: false,
          });
          onError?.(response.error);
        } else {
          setState({
            data: response.data,
            error: null,
            isLoading: false,
            isError: false,
            isSuccess: true,
          });
          if (response.data) {
            onSuccess?.(response.data);
          }
        }

        return response;
      } catch (err) {
        const error: ApiError = {
          code: 'UNKNOWN_ERROR',
          message: err instanceof Error ? err.message : 'An unknown error occurred',
          statusCode: 0,
        };

        setState({
          data: null,
          error,
          isLoading: false,
          isError: true,
          isSuccess: false,
        });
        onError?.(error);

        return { data: null, error, meta: undefined };
      }
    },
    [apiCall, onSuccess, onError]
  );

  const reset = useCallback(() => {
    setState({
      data: null,
      error: null,
      isLoading: false,
      isError: false,
      isSuccess: false,
    });
  }, []);

  useEffect(() => {
    if (immediate) {
      execute();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [immediate, execute]);

  return {
    ...state,
    execute,
    reset,
  };
}

export function useMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<ApiResponse<TData>>,
  options: UseApiOptions<TData> = {}
) {
  const { onSuccess, onError } = options;

  const [state, setState] = useState<UseApiState<TData>>({
    data: null,
    error: null,
    isLoading: false,
    isError: false,
    isSuccess: false,
  });

  const execute = useCallback(
    async (variables: TVariables) => {
      setState((prev) => ({ ...prev, isLoading: true, isError: false, isSuccess: false }));

      try {
        const response = await mutationFn(variables);

        if (response.error) {
          setState({
            data: null,
            error: response.error,
            isLoading: false,
            isError: true,
            isSuccess: false,
          });
          onError?.(response.error);
        } else {
          setState({
            data: response.data,
            error: null,
            isLoading: false,
            isError: false,
            isSuccess: true,
          });
          if (response.data) {
            onSuccess?.(response.data);
          }
        }

        return response;
      } catch (err) {
        const error: ApiError = {
          code: 'UNKNOWN_ERROR',
          message: err instanceof Error ? err.message : 'An unknown error occurred',
          statusCode: 0,
        };

        setState({
          data: null,
          error,
          isLoading: false,
          isError: true,
          isSuccess: false,
        });
        onError?.(error);

        return { data: null, error, meta: undefined };
      }
    },
    [mutationFn, onSuccess, onError]
  );

  const reset = useCallback(() => {
    setState({
      data: null,
      error: null,
      isLoading: false,
      isError: false,
      isSuccess: false,
    });
  }, []);

  return {
    ...state,
    mutate: execute,
    reset,
  };
}