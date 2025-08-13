import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

export interface OtpCredentials {
  email?: string;
  phone?: string;
  emailRedirectTo?: string;
  captchaToken?: string;
}

export interface OtpSignInResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email?: string;
    phone?: string;
  };
  session?: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
  };
}

export function useSignInWithOtp() {
  const mutationKey = ['auth', 'sign-in-with-otp'];

  const mutationFn = async (
    credentials: OtpCredentials
  ): Promise<OtpSignInResponse> => {
    const { emailRedirectTo, captchaToken, ...otpCredentials } = credentials;

    try {
      const response = await apiClient.post('/auth/otp/send', {
        ...otpCredentials,
        emailRedirectTo,
        captchaToken,
      });

      if (response.status !== 200) {
        const errorData = response.data || {};

        // Handle specific error cases
        if (response.status === 400) {
          throw new Error(errorData.message || 'Invalid credentials');
        }

        if (response.status === 404) {
          throw new Error(errorData.message || 'User not found');
        }

        if (response.status === 429) {
          throw new Error(
            errorData.message || 'Too many requests. Please try again later.'
          );
        }

        if (response.status === 422) {
          throw new Error(errorData.message || 'Validation failed');
        }

        throw new Error(errorData.message || 'Failed to send OTP');
      }

      const data: OtpSignInResponse = response.data;

      // Check if OTP was sent successfully
      if (!data.success) {
        throw new Error(data.message || 'Failed to send OTP');
      }

      return data;
    } catch (error) {
      if (error instanceof Error) {
        // Check if this is an error we should ignore during development
        if (shouldIgnoreError(error.message)) {
          console.warn(`Ignoring error during development: ${error.message}`);
          return {
            success: true,
            message: 'OTP sent successfully',
          } as OtpSignInResponse;
        }
        throw error;
      }
      throw new Error('An unexpected error occurred');
    }
  };

  return useMutation({
    mutationFn,
    mutationKey,
  });
}

export default useSignInWithOtp;

function shouldIgnoreError(error: string) {
  return (
    isSmsProviderNotSetupError(error) || isEmailProviderNotSetupError(error)
  );
}

function isSmsProviderNotSetupError(error: string) {
  return (
    error.toLowerCase().includes('sms provider') ||
    error.toLowerCase().includes('sms service') ||
    error.toLowerCase().includes('twilio')
  );
}

function isEmailProviderNotSetupError(error: string) {
  return (
    error.toLowerCase().includes('email provider') ||
    error.toLowerCase().includes('email service') ||
    error.toLowerCase().includes('smtp')
  );
}
