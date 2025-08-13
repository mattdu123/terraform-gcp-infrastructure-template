import { withI18n } from '@/lib/i18n/with-i18n';
import { JobDetailsContainer } from './_components/job-details-container';
import { PageBody } from '@/components/ui/bcm/page';

async function JobDetailsPage({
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

export default withI18n(JobDetailsPage);
