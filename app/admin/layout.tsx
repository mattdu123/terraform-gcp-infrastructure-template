import {
  Page,
  PageMobileNavigation,
  PageNavigation,
} from '@/components/ui/bcm/page';

import { AdminSidebar } from './_components/admin-sidebar';
import { AdminMobileNavigation } from './_components/admin-mobile-navigation';
import { requireUserInServerComponent } from '@/lib/services/require-user-in-server-component';
import { redirect } from 'next/navigation';

export const metadata = {
  title: `Super Admin`,
};

export default async function AdminLayout(props: React.PropsWithChildren) {
  const user = await requireUserInServerComponent();

  if (user.role !== 'ADMIN') {
    redirect('/');
  }

  return (
    <Page style={'sidebar'}>
      <PageNavigation>
        <AdminSidebar user={user} />
      </PageNavigation>

      <PageMobileNavigation>
        <AdminMobileNavigation />
      </PageMobileNavigation>

      {props.children}
    </Page>
  );
}
