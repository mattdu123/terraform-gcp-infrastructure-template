'use client';

import { useContext } from 'react';

import { useRouter } from 'next/navigation';

import { AccountSelector } from '@/components/account/account-selector';
import { SidebarContext } from '@/components/ui/bcm/sidebar';

import pathsConfig from '@/config/path.config';

export function HomeAccountSelector(props: {
  accounts: Array<{
    label: string | null;
    value: string | null;
    image: string | null;
  }>;

  userId: string;
}) {
  const router = useRouter();
  const { collapsed } = useContext(SidebarContext);

  return (
    <AccountSelector
      collapsed={collapsed}
      accounts={props.accounts}
      userId={props.userId}
      onAccountChange={(value) => {
        if (value) {
          const path = pathsConfig.worker.accountHome.replace(
            '[account]',
            value
          );
          router.replace(path);
        }
      }}
    />
  );
}
