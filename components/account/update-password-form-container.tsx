'use client';

import { useUser } from '@/lib/hooks/use-user';
import { Alert } from '@/components/ui/shadcn/alert';
import { LoadingOverlay } from '@/components/ui/bcm/loading-overly';
import { Trans } from '@/components/ui/bcm/trans';

import { UpdatePasswordForm } from './update-password-form';

export function UpdatePasswordFormContainer(
  props: React.PropsWithChildren<{
    callbackPath: string;
  }>
) {
  const { data: user, isPending } = useUser({ user: null });

  if (isPending) {
    return <LoadingOverlay fullPage={false} />;
  }

  if (!user) {
    return null;
  }

  const canUpdatePassword = true;

  if (!canUpdatePassword) {
    return <WarnCannotUpdatePasswordAlert />;
  }

  return <UpdatePasswordForm callbackPath={props.callbackPath} user={user} />;
}

function WarnCannotUpdatePasswordAlert() {
  return (
    <Alert variant={'warning'}>
      <Trans i18nKey={'common:cannotUpdatePassword'} />
    </Alert>
  );
}
