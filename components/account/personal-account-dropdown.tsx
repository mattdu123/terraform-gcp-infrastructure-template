'use client';

import { useMemo } from 'react';

import Link from 'next/link';

import type { User } from '@/lib/types/user';

import { EllipsisVertical, LogOut, Shield, UserRound } from 'lucide-react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/shadcn/dropdown-menu';
import { If } from '@/components/ui/bcm/if';
import { SubMenuModeToggle } from '@/components/ui/bcm/mode-toggle';
import { ProfileAvatar } from '@/components/ui/bcm/profile-avatar';
import { Trans } from '@/components/ui/bcm/trans';
import { cn } from '@/lib/utils/cn';

import { usePersonalAccountData } from '@/lib/hooks/use-personal-account-data';

export function PersonalAccountDropdown({
  className,
  user,
  signOutRequested,
  showProfileName = true,
  paths,
  features,
}: {
  user: User;

  account?: {
    id: string | null;
    name: string | null;
    picture_url: string | null;
  };

  signOutRequested: () => unknown;

  paths: {
    settings: string;
    profile: string;
  };

  features: {
    enableThemeToggle: boolean;
  };

  showProfileName?: boolean;

  className?: string;
}) {
  const { data: personalAccountData } = usePersonalAccountData({
    userId: user.id,
  });

  const signedInAsLabel = useMemo(() => {
    const email = user?.email ?? undefined;

    return email;
  }, [user]);

  const displayName = personalAccountData?.name ?? user?.email ?? '';

  const isSuperAdmin = useMemo(() => {
    return user?.role === 'SUPER_ADMIN';
  }, [user]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open your profile menu"
        data-test={'account-dropdown-trigger'}
        className={cn(
          'animate-in fade-in group flex cursor-pointer items-center focus:outline-none',
          className ?? '',
          {
            ['active:bg-secondary/50 items-center space-x-2.5 rounded-md' +
            ' hover:bg-secondary p-2 transition-colors']: showProfileName,
          }
        )}
      >
        <ProfileAvatar
          className={'group-hover:border-primary/10 border border-transparent'}
          displayName={displayName ?? user?.email ?? ''}
          pictureUrl={personalAccountData?.picture_url}
        />

        <If condition={showProfileName}>
          <div
            className={
              'fade-in animate-in flex w-full flex-col truncate text-left'
            }
          >
            <span
              data-test={'account-dropdown-display-name'}
              className={'truncate text-sm'}
            >
              {displayName}
            </span>

            <span
              data-test={'account-dropdown-email'}
              className={'text-muted-foreground truncate text-xs'}
            >
              {signedInAsLabel}
            </span>
          </div>

          <EllipsisVertical
            className={'text-muted-foreground mr-1 hidden h-8 group-hover:flex'}
          />
        </If>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className={'xl:!min-w-[15rem]'}
        collisionPadding={{ right: 20, left: 20 }}
        sideOffset={10}
      >
        <DropdownMenuItem className={'!h-10 rounded-none'}>
          <div
            className={'flex flex-col justify-start truncate text-left text-xs'}
          >
            <div className={'text-muted-foreground'}>
              <Trans i18nKey={'common:signedInAs'} />
            </div>

            <div>
              <span className={'block truncate'}>{signedInAsLabel}</span>
            </div>
          </div>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link
            className={'s-full flex items-center space-x-2'}
            href={paths.settings}
          >
            <UserRound className={'h-5'} />

            <span>
              <Trans i18nKey={'common:routes.settings'} />
            </span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <If condition={isSuperAdmin}>
          <DropdownMenuSeparator />

          <DropdownMenuItem asChild>
            <Link
              className={'s-full flex items-center space-x-2'}
              href={'/admin'}
            >
              <Shield className={'h-5'} />

              <span>Admin</span>
            </Link>
          </DropdownMenuItem>
        </If>

        <DropdownMenuSeparator />

        <If condition={features.enableThemeToggle}>
          <SubMenuModeToggle />
        </If>

        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <DropdownMenuItem asChild>
            <Link
              className={'s-full flex items-center space-x-2'}
              href={paths.profile}
            >
              <UserRound className={'h-5'} />

              <span>
                <Trans i18nKey={'common:routes.profile'} />
              </span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuItem>

        <DropdownMenuItem
          data-test={'account-dropdown-sign-out'}
          role={'button'}
          className={'cursor-pointer'}
          onClick={signOutRequested}
        >
          <span className={'flex w-full items-center space-x-2'}>
            <LogOut className={'h-5'} />

            <span>
              <Trans i18nKey={'auth:signOut'} />
            </span>
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
