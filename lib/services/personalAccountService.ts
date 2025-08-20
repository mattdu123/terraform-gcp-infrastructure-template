import { apiClient } from '@lib/api/client';
import handleApiError from '../utils/api-error-handler';
import { AccountData } from '../types/account';
import { InquiryData } from '@/lib/types/inquiry';

export const personalAccountService = {
  fetchPersonalAccount: async (userId: string) => {
    try {
      const response = await apiClient.get<AccountData>(`/users/${userId}`);
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },
  createNewInquiry: async () => {
    try {
      const response = await apiClient.post<InquiryData>(
        `/identity-verification/create-inquiry`
      );
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },
};
