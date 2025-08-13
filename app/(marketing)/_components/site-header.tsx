import type { User } from '@/lib/types/user';

import { Header } from '@/components/ui/bcm/marketing/header';

import { TensoractIcon } from '@/components/common/icons';

import { SiteHeaderAccountSection } from './site-header-account-section';
import { SiteNavigation } from './site-navigation';

export function SiteHeader(props: { user?: User | null }) {
  return (
    <Header
      logo={<TensoractIcon />}
      navigation={<SiteNavigation />}
      actions={<SiteHeaderAccountSection user={props.user ?? null} />}
    />
  );
}
