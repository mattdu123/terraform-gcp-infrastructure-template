'use client';

import { LoadingOverlay } from '@/components/ui/bcm/loading-overly';
import { useAuth } from '@/components/common/auth-provider';

import { UpdateEmailForm } from './update-email-form';

export function UpdateEmailFormContainer(props: { callbackPath: string }) {
  // Get user from auth context
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingOverlay fullPage={false} />;
  }

  if (!user) {
    return null;
  }

  return <UpdateEmailForm callbackPath={props.callbackPath} user={user} />;
}
