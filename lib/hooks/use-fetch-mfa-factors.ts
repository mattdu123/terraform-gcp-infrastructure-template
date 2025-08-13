import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import handleApiError from '@/lib/utils/api-error-handler';
import type { MFAFactorsResponse } from '@/lib/types/factor';

export function useFetchAuthFactors(userId: string) {
  return useQuery({
    queryKey: ['mfa-factors', userId],
    queryFn: async (): Promise<MFAFactorsResponse> => {
      try {
        const response = await apiClient.get<MFAFactorsResponse>(
          `/users/${userId}/mfa/factors`
        );
        return response.data;
      } catch (error) {
        return handleApiError(error);
      }
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
}
