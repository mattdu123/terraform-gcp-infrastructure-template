import { createServerApiClient } from '@/lib/api/server-client';

import { SiteFooter } from './_components/site-footer';
import { SiteHeader } from './_components/site-header';
import { withI18n } from '@/lib/i18n/with-i18n';

async function SiteLayout(props: React.PropsWithChildren) {
  let user = null;

  try {
    const api = await createServerApiClient();
    const response = await api.get('/auth/me');
    user = response.data;
  } catch {
    // User is not authenticated, which is fine for the marketing layout
    // Don't throw error, just continue with user = null
    console.log('User not authenticated for marketing layout');
  }

  return (
    <div className={'flex min-h-[100vh] flex-col'}>
      <SiteHeader user={user} />

      {props.children}

      <SiteFooter />
    </div>
  );
}

export default withI18n(SiteLayout);
