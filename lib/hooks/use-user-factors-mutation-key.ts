import { useMemo } from 'react';

export function useFactorsMutationKey(userId: string) {
  return useMemo(() => ['mfa-factors', userId], [userId]);
}
