import { PageBody } from '@/components/ui/bcm/page';
import { withI18n } from '@/lib/i18n/with-i18n';
import { BestMatchContainer } from './_components/best-match-container';

function BestMatchPage() {
  return (
    <PageBody>
      <BestMatchContainer />
    </PageBody>
  );
}

export default withI18n(BestMatchPage);
