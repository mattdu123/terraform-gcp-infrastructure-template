import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import handleApiError from '@/lib/utils/api-error-handler';

export interface UpdateAccountDataParams {
  name?: string;
  avatar_url?: string;
  bio?: string;
  location?: string;
  website?: string;
  [key: string]: unknown;
}

export function useUpdateAccountData(accountId: string) {
  const queryClient = useQueryClient();
  const mutationKey = ['account:data', accountId];

  const mutationFn = async (data: UpdateAccountDataParams) => {
    try {
      // Call your backend API to update the account
      const response = await apiClient.patch(`/accounts/${accountId}`, data);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  };

  return useMutation({
    mutationKey,
    mutationFn,
    onSuccess: (data) => {
      // Invalidate and refetch account-related queries
      queryClient.invalidateQueries({ queryKey: ['account:data', accountId] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['user:profile'] });

      // Update cache with new data
      queryClient.setQueryData(['account:data', accountId], data);
    },
    onError: (error) => {
      console.error('Error updating account data:', error);
    },
  });
}
