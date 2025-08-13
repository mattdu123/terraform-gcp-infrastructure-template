'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/services/authService';
import { apiClient } from '@/lib/api/client';
import type { User } from '@/lib/types/user';
import pathsConfig from '@/config/path.config';
import type { Provider } from '@/lib/types/provider';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithProvider: (provider: Provider) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to set cookie
const setCookie = (name: string, value: string, days: number = 7) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Strict`;
};

// Helper function to remove cookie
const removeCookie = (name: string) => {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Only check auth if a token exists
    if (
      localStorage.getItem('auth_token') ||
      document.cookie.includes('auth_token=')
    ) {
      checkAuth();
    } else {
      setIsLoading(false);
    }
  }, []);

  const checkAuth = async () => {
    try {
      const response = await apiClient.get<User>('/auth/me');
      if (response.data) {
        setUser(response.data);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { session } = await authService.signIn(email, password);
      localStorage.setItem('auth_token', session.access_token);
      setCookie('auth_token', session.access_token, 7);
      await checkAuth();
      // Redirect to callback for role-based redirection
      router.push(pathsConfig.auth.callback);
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    }
  };

  const signInWithProvider = async (provider: Provider) => {
    try {
      const response = await apiClient.post(`/auth/${provider}/login`);
      const { url } = response.data;
      window.location.href = url;
    } catch (error) {
      console.error(`${provider} sign in failed:`, error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await authService.signOut();
      localStorage.removeItem('auth_token');
      removeCookie('auth_token');
      setUser(null);
      // No need to call checkAuth here!
      router.push(pathsConfig.auth.signIn);
    } catch (error) {
      console.error('Sign out failed:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        signIn,
        signInWithProvider,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
