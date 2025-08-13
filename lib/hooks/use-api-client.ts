import { useMemo } from 'react';
import { apiClient } from '@/lib/api/client';
import { createApiClient } from '@/lib/api/client';

/**
 * @name useApiClient
 * @description Hook for accessing the API client with authentication
 * @example
 * const apiClient = useApiClient();
 * const response = await apiClient.get('/users/me');
 */
export function useApiClient() {
  return useMemo(() => apiClient, []);
}

/**
 * @name useAuthenticatedApiClient
 * @description Hook for creating an authenticated API client with custom headers
 * @example
 * const authClient = useAuthenticatedApiClient();
 * const response = await authClient.get('/protected-endpoint');
 */
export function useAuthenticatedApiClient() {
  return useMemo(() => {
    // Get auth token from localStorage or cookies
    const authToken =
      typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;

    if (authToken) {
      return createApiClient();
    }

    // Return the default client if no auth token
    return apiClient;
  }, []);
}

/**
 * @name useApiClientWithToken
 * @description Hook for creating an API client with a specific token
 * @param token - The authentication token to use
 * @example
 * const client = useApiClientWithToken('your-token-here');
 * const response = await client.get('/users/me');
 */
export function useApiClientWithToken(token: string | null) {
  return useMemo(() => {
    if (!token) {
      return apiClient;
    }

    return createApiClient();
  }, [token]);
}

/**
 * @name useDatabase
 * @description Legacy hook for backward compatibility - now returns the API client
 * @deprecated Use useApiClient instead
 */
export function useDatabase() {
  console.warn('useSupabase is deprecated. Use useApiClient instead.');
  return useApiClient();
}
