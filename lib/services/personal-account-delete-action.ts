'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { createDeletePersonalAccountService } from '@/lib/utils/delete-personal-account';
import { authService } from '@/lib/services/authService';

import { DeletePersonalAccountSchema } from '@/components/account/schema/delete-personal-account.schema';

const enableAccountDeletion =
  process.env.NEXT_PUBLIC_ENABLE_PERSONAL_ACCOUNT_DELETION === 'true';

/**
 * @name useDeletePersonalAccount
 * @description Hook for deleting personal account using custom backend API
 * @example
 * const deleteAccount = useDeletePersonalAccount();
 * await deleteAccount.mutateAsync({ userId: 'user123', confirmation: 'DELETE' });
 */
export function useDeletePersonalAccount() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const deleteService = createDeletePersonalAccountService();

  return useMutation({
    mutationFn: async (params: {
      userId: string;
      userEmail?: string | null;
      confirmation: string;
    }) => {
      // Validate the confirmation
      const { success } = DeletePersonalAccountSchema.safeParse({
        confirmation: params.confirmation,
      });

      if (!success) {
        throw new Error(
          'Invalid confirmation. Please type "DELETE" to confirm.'
        );
      }

      if (!enableAccountDeletion) {
        throw new Error('Account deletion is not enabled');
      }

      console.log(
        `[account.delete] Deleting account for user: ${params.userId}`
      );

      // Sign out the user before deleting their account
      await authService.signOut();

      // Delete the user's account
      const result = await deleteService.deletePersonalAccount({
        userId: params.userId,
        userEmail: params.userEmail,
      });

      console.log(
        `[account.delete] Account deletion request successfully sent`
      );

      return result;
    },
    onSuccess: () => {
      // Clear all queries from the cache
      queryClient.clear();

      // Redirect to the home page
      router.push('/');
    },
    onError: (error) => {
      console.error('Error deleting account:', error);
    },
  });
}

/**
 * @name useConfirmAccountDeletion
 * @description Hook for confirming account deletion (useful for 2FA or additional verification)
 */
export function useConfirmAccountDeletion() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const deleteService = createDeletePersonalAccountService();

  return useMutation({
    mutationFn: async (params: {
      userId: string;
      confirmationCode?: string;
      password?: string;
    }) => {
      console.log(
        `[account.delete] Confirming account deletion for user: ${params.userId}`
      );

      const result = await deleteService.confirmAccountDeletion({
        userId: params.userId,
        confirmationCode: params.confirmationCode,
        password: params.password,
      });

      return result;
    },
    onSuccess: () => {
      // Clear all queries from the cache
      queryClient.clear();

      // Redirect to the home page
      router.push('/');
    },
    onError: (error) => {
      console.error('Error confirming account deletion:', error);
    },
  });
}

/**
 * @name useCancelAccountDeletion
 * @description Hook for cancelling a pending account deletion request
 */
export function useCancelAccountDeletion() {
  const queryClient = useQueryClient();
  const deleteService = createDeletePersonalAccountService();

  return useMutation({
    mutationFn: async (params: { userId: string }) => {
      console.log(
        `[account.delete] Cancelling account deletion for user: ${params.userId}`
      );

      const result = await deleteService.cancelAccountDeletion({
        userId: params.userId,
      });

      return result;
    },
    onSuccess: () => {
      // Invalidate user-related queries to refresh the UI
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['account:data'] });
    },
    onError: (error) => {
      console.error('Error cancelling account deletion:', error);
    },
  });
}

/**
 * @name deletePersonalAccountAction
 * @description Legacy function for backward compatibility - now uses the hook internally
 * @deprecated Use useDeletePersonalAccount hook instead
 */
export async function deletePersonalAccountAction(
  formData: FormData,
  user: { id: string; email?: string | null }
) {
  const deleteAccount = useDeletePersonalAccount();

  const confirmation = formData.get('confirmation') as string;

  return deleteAccount.mutateAsync({
    userId: user.id,
    userEmail: user.email,
    confirmation,
  });
}
