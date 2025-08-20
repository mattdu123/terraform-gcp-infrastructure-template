'use client';

import { useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';

import { useAppEvents } from '@/lib/share/events/use-app-events';
import useSignUpWithEmailAndPassword from '@/lib/hooks/use-sign-up-with-email-and-password';
import { AuthErrorAlert } from './auth-error-alert';
import { PasswordSignUpForm } from './password-sign-up-form';
import { useCaptchaToken } from './captcha/client/use-captcha-token';

// Helper function to set cookie
const setCookie = (name: string, value: string, days: number = 7) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Strict`;
};

interface EmailPasswordSignUpContainerProps {
  displayTermsCheckbox?: boolean;
  defaultValues?: {
    email: string;
  };
  onSignUp?: (userId?: string) => unknown;
  emailRedirectTo: string;
}

export function EmailPasswordSignUpContainer({
  defaultValues,
  onSignUp,
  emailRedirectTo,
  displayTermsCheckbox,
}: EmailPasswordSignUpContainerProps) {
  const { captchaToken, resetCaptchaToken } = useCaptchaToken();
  const signUpMutation = useSignUpWithEmailAndPassword();
  const redirecting = useRef(false);
  const appEvents = useAppEvents();
  const router = useRouter();

  const loading = signUpMutation.isPending || redirecting.current;

  const onSignupRequested = useCallback(
    async (credentials: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      role: 'REQUESTER' | 'WORKER';
      country: string;
    }) => {
      if (loading) {
        return;
      }

      try {
        const data = await signUpMutation.mutateAsync({
          ...credentials,
          emailRedirectTo,
          captchaToken,
        });

        // Store the auth token in both localStorage and cookies
        if (data?.session?.access_token) {
          localStorage.setItem('auth_token', data.session.access_token);
          setCookie('auth_token', data.session.access_token, 7); // 7 days
        }

        appEvents.emit({
          type: 'user.signedUp',
          payload: {
            method: 'password',
          },
        });

        // REDIRECT BASED ON ROLE
        if (data?.user?.role === 'WORKER') {
          router.push('/worker/create-profile');
        } else if (data?.user?.role === 'REQUESTER') {
          router.push('/requester/create-profile');
        }

        if (onSignUp) {
          onSignUp(data.user?.id);
        }
      } catch (error) {
        console.error(error);
      } finally {
        resetCaptchaToken();
      }
    },
    [
      appEvents,
      captchaToken,
      emailRedirectTo,
      loading,
      onSignUp,
      resetCaptchaToken,
      signUpMutation,
      router,
    ]
  );

  return (
    <>
      <AuthErrorAlert error={signUpMutation.error?.message} />
      <PasswordSignUpForm
        onSubmit={onSignupRequested}
        loading={loading}
        defaultValues={defaultValues}
        displayTermsCheckbox={displayTermsCheckbox}
      />
    </>
  );
}
