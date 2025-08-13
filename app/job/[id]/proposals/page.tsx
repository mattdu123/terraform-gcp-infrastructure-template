import { withI18n } from '@/lib/i18n/with-i18n';
import { PageBody } from '@/components/ui/bcm/page';
import { JobDetailsContainer } from '../details/_components/job-details-container';

async function JobProposalsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ action: string }>;
}) {
  const { id } = await params;
  const { action } = await searchParams;

  return (
    <PageBody>
      <JobDetailsContainer projectId={id} action={action} />
    </PageBody>
  );
}

export default withI18n(JobProposalsPage);
