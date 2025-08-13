import { createI18nServerInstance } from '@/lib/i18n/i18n.server';
import { withI18n } from '@/lib/i18n/with-i18n';
import { ApplyContainer } from './_components/apply-container';
import { Project } from '@/lib/services/project-service';

export const generateMetadata = async () => {
  const i18n = await createI18nServerInstance();
  const title = i18n.t('project:title');

  return {
    title,
  };
};

async function ApplyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ jobData?: string }>;
}) {
  const { id } = await params;
  const { jobData } = await searchParams;

  let job: Project | null = null;

  if (jobData) {
    try {
      job = JSON.parse(decodeURIComponent(jobData));
    } catch (error) {
      console.error('Error parsing job data:', error);
    }
  }

  return <ApplyContainer projectId={id} job={job} />;
}

export default withI18n(ApplyPage);
