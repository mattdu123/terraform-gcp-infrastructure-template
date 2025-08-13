import { apiClient } from '@lib/api/client';
import handleApiError from '../utils/api-error-handler';
import { AccountData } from '../types/account';

export const personalAccountService = {
  fetchPersonalAccount: async (userId: string) => {
    try {
      const response = await apiClient.get<AccountData>(`/users/${userId}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },
};
