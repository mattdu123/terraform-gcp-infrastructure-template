import { PageBody } from '@/components/ui/bcm/page';
import { withI18n } from '@/lib/i18n/with-i18n';
import { JobPostContainer } from './_components/job-post-container';

function JobPostPage() {
  return (
    <PageBody>
      <JobPostContainer />
    </PageBody>
  );
}

export default withI18n(JobPostPage);
