import { PageBody } from '@/components/ui/bcm/page';
import { withI18n } from '@/lib/i18n/with-i18n';
import { ProposalsAndOffersContainer } from './_components/proposals-and-offers-container';

async function ProposalsAndOffersPage() {
  return (
    <PageBody>
      <ProposalsAndOffersContainer />
    </PageBody>
  );
}

export default withI18n(ProposalsAndOffersPage);
