import { AdminDashboard } from './_components/admin-dashboard';
import { AdminGuard } from './_components/admin-guard';
import { PageBody, PageHeader } from '@/components/ui/bcm/page';

function AdminPage() {
  return (
    <>
      <PageHeader
        title={'Super Admin'}
        description={`Your SaaS stats at a glance`}
      />

      <PageBody>
        <AdminDashboard />
      </PageBody>
    </>
  );
}

export default AdminGuard(AdminPage);
