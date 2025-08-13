import { PageBody } from '@/components/ui/bcm/page';
import { Trans } from '@/components/ui/bcm/trans';

import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { withI18n } from '@/lib/i18n/with-i18n';

// local imports
import { HomeLayoutPageHeader } from '@/app/worker/(user)/_components/home-page-header';
import { redirect } from 'next/navigation';

export const generateMetadata = async () => {
  const i18n = await createI18nServerInstance();
  const title = i18n.t('requester:requesterTitle');

  return {
    title,
  };
};

function RequesterHomePage() {
  // Redirect to requester dashboard
  redirect('/requester/dashboard');

  return (
    <>
      <HomeLayoutPageHeader
        title={<Trans i18nKey={'requester:requesterTitle'} />}
        description={<Trans i18nKey={'requester:requesterTabDescription'} />}
      />

      <PageBody></PageBody>
    </>
  );
}

export default withI18n(RequesterHomePage);
