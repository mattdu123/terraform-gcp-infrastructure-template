import { PageBody, PageHeader } from '@/components/ui/bcm/page';
import { AdminGuard } from '../_components/admin-guard';
import { AdminRequesters } from './_components/admin-requesters';

function AdminRequestersPage() {
  return (
    <>
      <PageHeader title="Requesters" description="Manage requesters" />
      <PageBody>
        <AdminRequesters />
      </PageBody>
    </>
  );
}

export default AdminGuard(AdminRequestersPage);
