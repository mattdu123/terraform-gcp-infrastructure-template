import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '../services/authService';

const removeCookie = (name: string) => {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
};

export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      await authService.signOut();
    },
    onSuccess: () => {
      queryClient.clear();
      localStorage.removeItem('auth_token');
      removeCookie('auth_token');
      window.location.href = '/'; // Full reload to reset all state
    },
    onError: (error) => {
      console.error('Error signing out:', error);
    },
  });
}
