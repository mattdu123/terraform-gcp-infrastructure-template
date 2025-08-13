import { PageBody, PageHeader } from '@/components/ui/bcm/page';
import { AdminGuard } from '../_components/admin-guard';
import { AdminWorkers } from './_components/admin-workers';

function AdminWorkersPage() {
  return (
    <>
      <PageHeader title="Workers" description="Manage workers" />
      <PageBody>
        <AdminWorkers />
      </PageBody>
    </>
  );
}

export default AdminGuard(AdminWorkersPage);
