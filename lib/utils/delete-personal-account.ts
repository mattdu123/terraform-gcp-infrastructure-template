import { apiClient } from '@/lib/api/client';
import handleApiError from '@/lib/utils/api-error-handler';

export function createDeletePersonalAccountService() {
  return new DeletePersonalAccountService();
}

/**
 * @name DeletePersonalAccountService
 * @description Service for managing account deletion in the application
 * @example
 * const accountsService = createDeletePersonalAccountService();
 * await accountsService.deletePersonalAccount({ userId: 'user123' });
 */
class DeletePersonalAccountService {
  private namespace = 'accounts.delete';

  /**
   * @name deletePersonalAccount
   * Delete personal account of a user.
   * This will delete the user from the authentication provider and cancel all subscriptions.
   *
   * Permissions are not checked here, as they are checked on the backend.
   * USE WITH CAUTION. THE USER MUST HAVE THE NECESSARY PERMISSIONS.
   */
  async deletePersonalAccount(params: {
    userId: string;
    userEmail?: string | null;
  }) {
    const userId = params.userId;
    const ctx = { userId, name: this.namespace };

    console.log(
      `[${this.namespace}] User requested to delete their personal account. Processing...`,
      ctx
    );

    try {
      // Call your backend API to delete the user account
      const response = await apiClient.delete(`/users/${userId}/account`, {
        data: {
          userEmail: params.userEmail,
        },
      });

      console.log(`[${this.namespace}] User successfully deleted!`, {
        ...ctx,
        response: response.data,
      });

      return response.data;
    } catch (error) {
      console.error(`[${this.namespace}] Encountered an error deleting user`, {
        ...ctx,
        error,
      });

      return handleApiError(error);
    }
  }

  /**
   * @name confirmAccountDeletion
   * Send a confirmation request to delete the account (useful for 2FA or additional verification)
   */
  async confirmAccountDeletion(params: {
    userId: string;
    confirmationCode?: string;
    password?: string;
  }) {
    const userId = params.userId;
    const ctx = { userId, name: this.namespace };

    console.log(`[${this.namespace}] Confirming account deletion...`, ctx);

    try {
      const response = await apiClient.post(
        `/users/${userId}/account/confirm-deletion`,
        {
          confirmationCode: params.confirmationCode,
          password: params.password,
        }
      );

      console.log(`[${this.namespace}] Account deletion confirmed!`, {
        ...ctx,
        response: response.data,
      });

      return response.data;
    } catch (error) {
      console.error(`[${this.namespace}] Error confirming account deletion`, {
        ...ctx,
        error,
      });

      return handleApiError(error);
    }
  }

  /**
   * @name cancelAccountDeletion
   * Cancel a pending account deletion request
   */
  async cancelAccountDeletion(params: { userId: string }) {
    const userId = params.userId;
    const ctx = { userId, name: this.namespace };

    console.log(`[${this.namespace}] Cancelling account deletion...`, ctx);

    try {
      const response = await apiClient.post(
        `/users/${userId}/account/cancel-deletion`
      );

      console.log(`[${this.namespace}] Account deletion cancelled!`, {
        ...ctx,
        response: response.data,
      });

      return response.data;
    } catch (error) {
      console.error(`[${this.namespace}] Error cancelling account deletion`, {
        ...ctx,
        error,
      });

      return handleApiError(error);
    }
  }
}
