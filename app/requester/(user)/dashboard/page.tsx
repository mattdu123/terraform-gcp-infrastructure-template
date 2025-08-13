import { PageBody } from '@/components/ui/bcm/page';
import { withI18n } from '@/lib/i18n/with-i18n';
import { DashboardContainer } from './_components/dashboard-container';

function DashboardPage() {
  return (
    <PageBody>
      <DashboardContainer />
    </PageBody>
  );
}

export default withI18n(DashboardPage);
