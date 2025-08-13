import { withI18n } from '@/lib/i18n/with-i18n';
import { SearchContainer } from '../_components/search-container';

interface ProjectsSearchPageProps {
  searchParams: Promise<{
    q?: string;
    nbs?: string;
  }>;
}

async function ProjectsSearchPage({ searchParams }: ProjectsSearchPageProps) {
  const params = await searchParams;
  const query = params.q || '';

  return <SearchContainer query={query} category="projects" />;
}

export default withI18n(ProjectsSearchPage);
