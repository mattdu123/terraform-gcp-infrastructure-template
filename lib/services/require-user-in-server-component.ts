// bcm-frontend/lib/services/require-user-in-server-component.ts
import { redirect } from 'next/navigation';
import { AxiosError } from 'axios';
import type { User } from '@/lib/types/user';
import { createServerApiClient } from '../api/server-client';

export async function requireUserInServerComponent(): Promise<User> {
  try {
    const api = await createServerApiClient();
    const response = await api.get<User>('/auth/me');
    const user = response.data;

    if (!user || !user.id) {
      console.log(
        'Invalid user data received from backend, redirecting to sign in'
      );
      redirect('/auth/sign-in');
    }

    console.log(`Successfully authenticated user: ${user.email || user.id}`);
    return user;
  } catch (error: unknown) {
    console.error('Authentication error in server component:', error);

    // Check if it's an authentication error
    if (error instanceof AxiosError) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('Authentication failed, redirecting to sign in');
        redirect('/auth/sign-in');
      }
    }

    // For any other error, also redirect to sign-in as a fallback
    console.log('Unexpected error, redirecting to sign in');
    redirect('/auth/sign-in');
  }
}
