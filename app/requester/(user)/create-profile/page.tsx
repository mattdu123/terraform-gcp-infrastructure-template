import { PageBody } from '@/components/ui/bcm/page';
import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { withI18n } from '@/lib/i18n/with-i18n';
import { CreateRequesterProfileContainer } from './_components/create-worker-profile-container';

export const metadata = async () => {
  const i18n = await createI18nServerInstance();
  const title = i18n.t('requester:createProfileTitle');

  return {
    title,
  };
};

function CreateRequesterProfilePage() {
  return (
    <PageBody>
      <CreateRequesterProfileContainer />
    </PageBody>
  );
}

export default withI18n(CreateRequesterProfilePage);
