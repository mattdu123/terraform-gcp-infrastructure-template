import { AppBreadcrumbs } from '@/components/ui/bcm/app-breadcrumbs';
import { Trans } from '@/components/ui/bcm/trans';

import { withI18n } from '@/lib/i18n/with-i18n';

// local imports
import { HomeLayoutPageHeader } from '@/app/worker/(user)/_components/home-page-header';

function UserSettingsLayout(props: React.PropsWithChildren) {
  return (
    <>
      <HomeLayoutPageHeader
        title={<Trans i18nKey={'common:routes.settings'} />}
        description={<AppBreadcrumbs />}
      />

      {props.children}
    </>
  );
}

export default withI18n(UserSettingsLayout);
