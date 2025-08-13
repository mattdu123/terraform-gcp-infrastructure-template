import { PageBody } from '@/components/ui/bcm/page';
import { withI18n } from '@/lib/i18n/with-i18n';
import { TalentYouHiredContainer } from './_components/talent-you-hired-container';
function TalentYouHired() {
  return (
    <PageBody>
      <TalentYouHiredContainer />
    </PageBody>
  );
}

export default withI18n(TalentYouHired);
