'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';

import type { User } from '@/lib/types/user';

import { ArrowRightIcon } from 'lucide-react';

import { PersonalAccountDropdown } from '@/components/account/personal-account-dropdown';
import { useSignOut } from '@/lib/hooks/use-sign-out';
import { useUser } from '@/lib/hooks/use-user';
import { Button } from '@/components/ui/shadcn/button';
import { If } from '@/components/ui/bcm/if';
import { Trans } from '@components/ui/bcm/trans';

import featuresFlagConfig from '@/config/feature-flags.config';
import pathsConfig from '@/config/path.config';

const ModeToggle = dynamic(
  () => import('@/components/ui/bcm/mode-toggle').then((mod) => mod.ModeToggle),
  {
    ssr: false,
  }
);

const features = {
  enableThemeToggle: featuresFlagConfig.enableThemeToggle,
};

export function SiteHeaderAccountSection({
  user,
}: React.PropsWithChildren<{
  user: User | null;
}>) {
  if (!user) {
    return <AuthButtons />;
  }

  return <SuspendedPersonalAccountDropdown user={user} />;
}

function SuspendedPersonalAccountDropdown(props: { user: User | null }) {
  const signOut = useSignOut();
  const user = useUser({ user: props.user });
  const userData = user.data ?? props.user ?? null;

  if (userData) {
    const paths = {
      workerBestMatch: pathsConfig.worker.workerBestMatch,
      settings: pathsConfig.worker.workerAccountSettings,
      profile: pathsConfig.worker.profile.replace('[worker]', userData.id),
    };

    return (
      <PersonalAccountDropdown
        showProfileName={false}
        paths={paths}
        features={features}
        user={userData}
        signOutRequested={() => signOut.mutateAsync()}
      />
    );
  }

  return <AuthButtons />;
}

function AuthButtons() {
  return (
    <div className={'flex space-x-2'}>
      <div className={'hidden space-x-0.5 md:flex'}>
        <If condition={features.enableThemeToggle}>
          <ModeToggle />
        </If>

        <Button asChild variant={'ghost'}>
          <Link href={pathsConfig.auth.signIn}>
            <Trans i18nKey={'auth:signIn'} />
          </Link>
        </Button>
      </div>

      <Button asChild className="group" variant={'default'}>
        <Link href={pathsConfig.auth.signUp}>
          <Trans i18nKey={'auth:signUp'} />

          <ArrowRightIcon
            className={
              'ml-1 hidden h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 lg:block'
            }
          />
        </Link>
      </Button>
    </div>
  );
}
