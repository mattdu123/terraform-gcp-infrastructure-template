'use client';

import type { User } from '@/lib/types/user';

import { PersonalAccountDropdown } from '@/components/account/personal-account-dropdown';
import { useSignOut } from '@/lib/hooks/use-sign-out';
import { useUser } from '@/lib/hooks/use-user';

import featuresFlagConfig from '@/config/feature-flags.config';
import pathsConfig from '@/config/path.config';

const features = {
  enableThemeToggle: featuresFlagConfig.enableThemeToggle,
};

export function ProfileAccountDropdownContainer(props: { user: User }) {
  const signOut = useSignOut();
  const user = useUser({ user: props.user });
  const userData = user.data || props.user;

  const workerPaths = {
    settings: pathsConfig.worker.workerAccountSettings,
    profile: pathsConfig.worker.profile.replace('[worker]', userData.id),
  };

  const requesterPaths = {
    settings: pathsConfig.requester.requesterAccountSettings,
    profile: pathsConfig.requester.requesterProfile.replace(
      '[requester]',
      userData.id
    ),
  };

  return (
    <PersonalAccountDropdown
      className={'w-full'}
      paths={userData.role === 'worker' ? workerPaths : requesterPaths}
      features={features}
      user={userData}
      signOutRequested={() => signOut.mutateAsync()}
    />
  );
}
