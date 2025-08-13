import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import handleApiError from '@/lib/utils/api-error-handler';

// Define the user update parameters
export interface UpdateUserParams {
  email?: string;
  password?: string;
  phone?: string;
  data?: Record<string, unknown>;
  redirectTo?: string;
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: UpdateUserParams) => {
      const { redirectTo, ...updateData } = params;

      try {
        // Call your backend API to update the user
        const response = await apiClient.patch('/users/me', {
          ...updateData,
          emailRedirectTo: redirectTo, // Pass redirect URL if needed by your backend
        });

        return response.data;
      } catch (error) {
        return handleApiError(error);
      }
    },
    onSuccess: (data) => {
      // Invalidate and refetch user-related queries
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['auth:me'] });
      queryClient.invalidateQueries({ queryKey: ['account:data'] });

      // Optionally update the cache with the new user data
      queryClient.setQueryData(['user'], data);
    },
    onError: (error) => {
      console.error('Error updating user:', error);
    },
  });
}

/**
 * @name useUpdateUserProfile
 * @description Hook for updating user profile information (name, avatar, etc.)
 */
export function useUpdateUserProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileData: {
      name?: string;
      avatar_url?: string;
      bio?: string;
      location?: string;
      website?: string;
      [key: string]: unknown;
    }) => {
      try {
        const response = await apiClient.patch(
          '/users/me/profile',
          profileData
        );
        return response.data;
      } catch (error) {
        return handleApiError(error);
      }
    },
    onSuccess: (data) => {
      // Invalidate profile-related queries
      queryClient.invalidateQueries({ queryKey: ['user:profile'] });
      queryClient.invalidateQueries({ queryKey: ['account:data'] });

      // Update cache
      queryClient.setQueryData(['user:profile'], data);
    },
    onError: (error) => {
      console.error('Error updating user profile:', error);
    },
  });
}

/**
 * @name useUpdateUserEmail
 * @description Hook specifically for updating user email with verification
 */
export function useUpdateUserEmail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { email: string; redirectTo?: string }) => {
      try {
        const response = await apiClient.patch('/users/me/email', {
          email: params.email,
          redirectTo: params.redirectTo,
        });
        return response.data;
      } catch (error) {
        return handleApiError(error);
      }
    },
    onSuccess: () => {
      // Invalidate user queries
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['auth:me'] });
    },
    onError: (error) => {
      console.error('Error updating user email:', error);
    },
  });
}

/**
 * @name useUpdateUserPassword
 * @description Hook specifically for updating user password
 */
export function useUpdateUserPassword() {
  return useMutation({
    mutationFn: async (params: {
      currentPassword: string;
      newPassword: string;
    }) => {
      try {
        const response = await apiClient.patch('/users/me/password', {
          currentPassword: params.currentPassword,
          newPassword: params.newPassword,
        });
        return response.data;
      } catch (error) {
        return handleApiError(error);
      }
    },
    onError: (error) => {
      console.error('Error updating user password:', error);
    },
  });
}
