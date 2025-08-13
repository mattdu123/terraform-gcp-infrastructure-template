import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/authService';

interface Credentials {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'REQUESTER' | 'WORKER';
  country: string;
  emailRedirectTo?: string;
  captchaToken?: string;
}

export interface SignUpResponse {
  user: {
    firstName: string;
    lastName: string;
    id: string;
    email: string;
    email_confirmed_at?: string;
    country: string;
    role: 'REQUESTER' | 'WORKER';
    createdAt: string;
    updatedAt: string;
  };
  session?: {
    access_token: string;
    refresh_token: string;
    expires_at: number;
  };
  message?: string;
}

// Custom error types for better error handling
export interface SignUpError {
  type: 'USER_EXISTS' | 'VALIDATION_ERROR' | 'NETWORK_ERROR' | 'UNKNOWN_ERROR';
  message: string;
  status?: number;
}

export function useSignUpWithEmailAndPassword() {
  const mutationKey = ['auth', 'sign-up-with-email-password'];

  const mutationFn = async (params: Credentials): Promise<SignUpResponse> => {
    const { emailRedirectTo, captchaToken, ...credentials } = params;

    console.log('emailRedirectTo', emailRedirectTo);
    console.log('captchaToken', captchaToken);
    console.log('credentials', credentials);

    try {
      const response = await authService.signUp(
        credentials.firstName,
        credentials.lastName,
        credentials.email,
        credentials.password,
        credentials.role,
        credentials.country
      );

      if (!response) {
        const error: SignUpError = {
          type: 'UNKNOWN_ERROR',
          message: 'Failed to sign up - no response received',
        };
        throw error;
      }

      return response;
    } catch (error: unknown) {
      // Transform different types of errors into SignUpError format
      let signUpError: SignUpError;

      // Type guard to check if error has response property
      const hasResponse = (
        err: unknown
      ): err is {
        response: { status: number; data?: { message?: string } };
      } => {
        return typeof err === 'object' && err !== null && 'response' in err;
      };

      // Type guard to check if error has code property
      const hasCode = (err: unknown): err is { code: string } => {
        return typeof err === 'object' && err !== null && 'code' in err;
      };

      // Type guard to check if error has message property
      const hasMessage = (err: unknown): err is { message: string } => {
        return typeof err === 'object' && err !== null && 'message' in err;
      };

      if (hasResponse(error) && error.response.status === 409) {
        signUpError = {
          type: 'USER_EXISTS',
          message: 'User with this email already exists',
          status: 409,
        };
      } else if (hasResponse(error) && error.response.status === 400) {
        signUpError = {
          type: 'VALIDATION_ERROR',
          message: error.response.data?.message || 'Invalid input data',
          status: 400,
        };
      } else if (
        (hasCode(error) && error.code === 'NETWORK_ERROR') ||
        !navigator.onLine
      ) {
        signUpError = {
          type: 'NETWORK_ERROR',
          message: 'Network error - please check your connection',
        };
      } else {
        signUpError = {
          type: 'UNKNOWN_ERROR',
          message: hasMessage(error)
            ? error.message
            : 'An unexpected error occurred',
          status: hasResponse(error) ? error.response.status : undefined,
        };
      }

      throw signUpError;
    }
  };

  return useMutation<SignUpResponse, SignUpError, Credentials>({
    mutationKey,
    mutationFn,
  });
}

export default useSignUpWithEmailAndPassword;
