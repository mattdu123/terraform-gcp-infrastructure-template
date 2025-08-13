import { apiClient } from '@/lib/api/client';
import handleApiError from '@/lib/utils/api-error-handler';
import { SignInResponse } from '../hooks/use-sign-in-with-email-password';
import { SignUpResponse } from '../hooks/use-sign-up-with-email-and-password';

export const authService = {
  signOut: async (): Promise<void> => {
    try {
      const response = await apiClient.post('/auth/logout');
      return response.data;
    } catch (error) {
      return handleApiError(error);
    }
  },

  signIn: async (email: string, password: string): Promise<SignInResponse> => {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password,
      });

      // Backend now returns the correct structure that matches SignInResponse
      return response.data as SignInResponse;
    } catch (error) {
      return handleApiError(error);
    }
  },

  signUp: async (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    role: string,
    country: string
  ): Promise<SignUpResponse> => {
    try {
      const response = await apiClient.post('/auth/signup', {
        firstName,
        lastName,
        email,
        password,
        role,
        country,
      });
      return response.data as unknown as SignUpResponse;
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default authService;
