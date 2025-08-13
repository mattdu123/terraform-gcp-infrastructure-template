'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiClient } from '@/lib/api/client';
import pathsConfig from '@/config/path.config';
import type { User } from '@/lib/types/user';
import {
  handleOAuthCallback,
  exchangeCodeForTokens,
} from '@/lib/hooks/use-sign-in-with-provider';

// Helper function to set cookie
const setCookie = (name: string, value: string, days: number = 7) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Strict`;
};

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      try {
        // Check for OAuth code in URL parameters
        const code = searchParams.get('code');
        const error = searchParams.get('error');
        const urlToken = searchParams.get('token'); // For magic link authentication
        const access_token = searchParams.get('access_token'); // Alternative token parameter

        if (error) {
          console.error('OAuth error:', error);
          router.replace('/auth/sign-in');
          return;
        }

        // If we have a token in URL parameters (magic link), store it
        if (urlToken) {
          localStorage.setItem('auth_token', urlToken);
          setCookie('auth_token', urlToken, 7);
          console.log('Token from URL stored successfully');
        } else if (access_token) {
          localStorage.setItem('auth_token', access_token);
          setCookie('auth_token', access_token, 7);
          console.log('Access token from URL stored successfully');
        }

        // If we have an OAuth code, exchange it for tokens
        if (code) {
          try {
            console.log('Exchanging OAuth code for tokens...');

            // Handle OAuth callback and validate state
            const { code: authCode } = handleOAuthCallback();

            // Exchange code for tokens
            const tokens = await exchangeCodeForTokens(authCode);

            if (tokens?.access_token) {
              localStorage.setItem('auth_token', tokens.access_token);
              setCookie('auth_token', tokens.access_token, 7);
              console.log('OAuth token stored successfully');
            }
          } catch (oauthError) {
            console.error('OAuth token exchange failed:', oauthError);
            router.replace('/auth/sign-in');
            return;
          }
        }

        // Get the token from localStorage (either from OAuth exchange or existing)
        const token = localStorage.getItem('auth_token');

        if (!token) {
          console.log('No auth token found, redirecting to sign in');
          router.replace('/auth/sign-in');
          return;
        }

        // Fetch user data using the client-side API client (which includes the token)
        const response = await apiClient.get<User>('/auth/me');
        const user = response.data;

        if (!user || !user.id) {
          console.log('Invalid user data, redirecting to sign in');
          router.replace('/auth/sign-in');
          return;
        }

        console.log('user', user);

        // Redirect based on user role
        if (user.role === 'WORKER') {
          router.replace(pathsConfig.worker.workerBestMatch);
        } else if (user.role === 'REQUESTER') {
          router.replace(pathsConfig.requester.requesterHome);
        } else if (user.role === 'ADMIN') {
          // For admin users, redirect to admin home
          router.replace(pathsConfig.admin.adminHome);
        } else {
          // Fallback for unknown roles
          router.replace('/');
        }
      } catch (error) {
        console.error('Authentication error in callback:', error);
        // If authentication fails, redirect to sign-in
        router.replace('/auth/sign-in');
      }
    };

    checkAuthAndRedirect();
  }, [router, searchParams]);

  // Show loading state while checking authentication
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
        <p className="mt-2 text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
}
