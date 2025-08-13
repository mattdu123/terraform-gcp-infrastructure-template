import { PageBody } from '@/components/ui/bcm/page';
import { Trans } from '@/components/ui/bcm/trans';

import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { withI18n } from '@/lib/i18n/with-i18n';

// local imports
import { HomeLayoutPageHeader } from './_components/home-page-header';

export const generateMetadata = async () => {
  const i18n = await createI18nServerInstance();
  const title = i18n.t('worker:workerTitle');

  return {
    title,
  };
};

function WorkerHomePage() {
  return (
    <>
      <HomeLayoutPageHeader
        title={<Trans i18nKey={'worker:workerTitle'} />}
        description={<Trans i18nKey={'worker:workerTabDescription'} />}
      />

      <PageBody></PageBody>
    </>
  );
}

export default withI18n(WorkerHomePage);
