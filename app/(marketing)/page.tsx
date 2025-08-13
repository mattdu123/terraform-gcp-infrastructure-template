import { withI18n } from '@/lib/i18n/with-i18n';
import { MarketingContainer } from './_components/marketing-container';
import { PageBody } from '@/components/ui/bcm/page';

function MarketingHomePage() {
  return (
    <PageBody>
      <MarketingContainer />
    </PageBody>
  );
}

export default withI18n(MarketingHomePage);
