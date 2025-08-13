import { PageBody } from '@/components/ui/bcm/page';

import { PersonalAccountSettingsContainer } from '@/components/account/personal-account-setting-container';
import authConfig from '@/config/auth.config';
import featureFlagsConfig from '@/config/feature-flags.config';
import pathsConfig from '@/config/path.config';
import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { withI18n } from '@/lib/i18n/with-i18n';
import { requireUserInServerComponent } from '@/lib/services/require-user-in-server-component';

const features = {
  enableAccountDeletion: featureFlagsConfig.enableAccountDeletion,
  enablePasswordUpdate: authConfig.providers.password,
};

const paths = {
  callback:
    pathsConfig.auth.callback +
    `?next=${pathsConfig.requester.requesterProfile}`,
};

export const generateMetadata = async () => {
  const i18n = await createI18nServerInstance();
  const title = i18n.t('common:settingsTab');

  return {
    title,
  };
};

async function RequesterAccountSettingsPage() {
  const user = await requireUserInServerComponent();

  return (
    <PageBody>
      <div className={'flex w-full flex-1 flex-col lg:max-w-2xl'}>
        <PersonalAccountSettingsContainer
          userId={user.id}
          features={features}
          paths={paths}
        />
      </div>
    </PageBody>
  );
}

export default withI18n(RequesterAccountSettingsPage);
