import { PageBody } from '@/components/ui/bcm/page';
import { createI18nServerInstance } from '@/lib/i18n/i18n.server';

import { withI18n } from '@/lib/i18n/with-i18n';
import { Trans } from '@/components/ui/bcm/trans';
import { HomeLayoutPageHeader } from '@/app/worker/(user)/_components/home-page-header';
import { RequesterProfileContainer } from './_components/requester-profile-container';

export const generateMetadata = async () => {
  const i18n = await createI18nServerInstance();
  const title = i18n.t('requester:profile');

  return {
    title,
  };
};

async function ProfileHomePage({
  params,
}: {
  params: Promise<{ requester: string }>;
}) {
  const resolvedParams = await params;

  return (
    <>
      <HomeLayoutPageHeader
        title={<Trans i18nKey={'worker:profile'} />}
        description={<Trans i18nKey={'worker:profileTabDescription'} />}
      />
      <PageBody>
        <RequesterProfileContainer requester={resolvedParams.requester} />
      </PageBody>
    </>
  );
}

export default withI18n(ProfileHomePage);
