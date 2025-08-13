import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { personalAccountService } from '@/lib/services/personalAccountService';
import { AccountData } from '@/lib/types/account';

interface UsePersonalAccountDataOptions {
  userId: string;
  partialAccount?: {
    id: string | null;
    name: string | null;
    picture_url: string | null;
  };
}

export function usePersonalAccountData({
  userId,
  partialAccount,
}: UsePersonalAccountDataOptions) {
  const queryKey = ['account:data', userId];

  const queryFn = async (): Promise<AccountData | null> => {
    if (!userId) {
      return null;
    }

    try {
      return await personalAccountService.fetchPersonalAccount(userId);
    } catch (error) {
      console.error('Error fetching account data:', error);
      throw error;
    }
  };

  return useQuery({
    queryKey,
    queryFn,
    enabled: !!userId,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    initialData: partialAccount?.id
      ? {
          id: partialAccount.id,
          name: partialAccount.name,
          picture_url: partialAccount.picture_url,
        }
      : undefined,
  });
}

export function useRevalidatePersonalAccountDataQuery() {
  const queryClient = useQueryClient();

  return useCallback(
    (userId: string) =>
      queryClient.invalidateQueries({
        queryKey: ['account:data', userId],
      }),
    [queryClient]
  );
}
