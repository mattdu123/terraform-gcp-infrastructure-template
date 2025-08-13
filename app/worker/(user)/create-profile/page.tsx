import { PageBody } from '@/components/ui/bcm/page';
import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { withI18n } from '@/lib/i18n/with-i18n';
import { CreateWorkerProfileContainer } from './_components/create-worker-profile-container';
import { requireUserInServerComponent } from '@/lib/services/require-user-in-server-component';

export const metadata = async () => {
  const i18n = await createI18nServerInstance();
  const title = i18n.t('worker:createProfileTitle');

  return {
    title,
  };
};

async function CreateWorkerProfilePage() {
  const user = await requireUserInServerComponent();

  return (
    <PageBody>
      <CreateWorkerProfileContainer userId={user.id} />
    </PageBody>
  );
}

export default withI18n(CreateWorkerProfilePage);
