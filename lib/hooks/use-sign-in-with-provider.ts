import { useMutation } from '@tanstack/react-query';
import { apiClient } from '../api/client';

// Define the OAuth provider types
export type OAuthProvider =
  | 'google'
  | 'github'
  | 'facebook'
  | 'twitter'
  | 'discord'
  | 'microsoft'
  | 'apple';

// Define the credentials interface for OAuth sign-in
export interface SignInWithOAuthCredentials {
  provider: OAuthProvider;
  redirectTo?: string;
  scopes?: string;
  queryParams?: Record<string, string>;
}

// Define the response interface from your backend
export interface OAuthSignInResponse {
  url: string; // The OAuth authorization URL
  state?: string; // OAuth state parameter for security
  codeVerifier?: string; // PKCE code verifier if using PKCE
}

// Define the error interface
export interface OAuthSignInError {
  message: string;
  code?: string;
  status?: number;
}

// Configuration for your backend API

export function useSignInWithProvider() {
  const mutationKey = ['auth', 'sign-in-with-provider'];

  const mutationFn = async (
    credentials: SignInWithOAuthCredentials
  ): Promise<OAuthSignInResponse> => {
    try {
      const response = await apiClient.post('/auth/oauth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider: credentials.provider,
          redirectTo: credentials.redirectTo,
          scopes: credentials.scopes,
          queryParams: credentials.queryParams,
        }),
      });

      if (response.status !== 200) {
        const errorData: OAuthSignInError = await response.data
          .json()
          .catch(() => ({
            message: `HTTP error! status: ${response.status}`,
            status: response.status,
          }));

        throw new Error(
          errorData.message ||
            `Failed to initiate OAuth sign-in: ${response.status}`
        );
      }

      const data: OAuthSignInResponse = await response.data.json();

      // Validate the response
      if (!data.url) {
        throw new Error('Invalid response from server: missing OAuth URL');
      }

      // Store OAuth state and code verifier in session storage for security
      if (data.state) {
        sessionStorage.setItem('oauth_state', data.state);
      }
      if (data.codeVerifier) {
        sessionStorage.setItem('oauth_code_verifier', data.codeVerifier);
      }

      // Redirect to the OAuth provider
      window.location.href = data.url;

      return data;
    } catch (error) {
      // Handle network errors and other exceptions
      if (error instanceof Error) {
        throw new Error(`OAuth sign-in failed: ${error.message}`);
      }
      throw new Error('OAuth sign-in failed: Unknown error occurred');
    }
  };

  return useMutation({
    mutationFn,
    mutationKey,
    retry: false, // Don't retry OAuth flows automatically
    onError: (error) => {
      console.error('OAuth sign-in error:', error);
    },
  });
}

// Optional: Helper function to handle OAuth callback
export function handleOAuthCallback() {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');
  const state = urlParams.get('state');
  const error = urlParams.get('error');

  if (error) {
    throw new Error(`OAuth error: ${error}`);
  }

  if (!code) {
    throw new Error('No authorization code received from OAuth provider');
  }

  // Verify state parameter for security
  const storedState = sessionStorage.getItem('oauth_state');
  if (state && storedState && state !== storedState) {
    throw new Error('OAuth state mismatch - possible CSRF attack');
  }

  return { code, state };
}

// Optional: Helper function to exchange code for tokens
export async function exchangeCodeForTokens(code: string) {
  const codeVerifier = sessionStorage.getItem('oauth_code_verifier');

  const response = await apiClient.post('/auth/oauth/callback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      code,
      codeVerifier,
    }),
  });

  if (response.status !== 200) {
    const errorData = await response.data.json().catch(() => ({
      message: `HTTP error! status: ${response.status}`,
    }));
    throw new Error(
      errorData.message ||
        `Failed to exchange code for tokens: ${response.status}`
    );
  }

  const tokens = await response.data.json();

  // Clean up session storage
  sessionStorage.removeItem('oauth_state');
  sessionStorage.removeItem('oauth_code_verifier');

  return tokens;
}
