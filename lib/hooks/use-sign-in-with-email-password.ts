import { useMutation } from '@tanstack/react-query';
import { type User, type AuthTokens } from '@/lib/types/user';
import { authService } from '../services/authService';

// Types for the authentication flow
export interface SignInCredentials {
  email: string;
  password: string;
  options?: {
    captchaToken?: string;
  };
}

export interface SignInResponse {
  user: User;
  session: AuthTokens;
}

export function useSignInWithEmailPassword() {
  const mutationKey = ['auth', 'sign-in-with-email-password'];

  const mutationFn = async (credentials: SignInCredentials) => {
    const response = await authService.signIn(
      credentials.email,
      credentials.password
    );

    if (!response) {
      throw new Error('Failed to sign in');
    }

    return response;
  };

  return useMutation({ mutationKey, mutationFn });
}
