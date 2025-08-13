import { withI18n } from '@/lib/i18n/with-i18n';
import { SearchContainer } from '../_components/search-container';

interface TalentSearchPageProps {
  searchParams: Promise<{
    q?: string;
    nbs?: string;
  }>;
}

async function TalentSearchPage({ searchParams }: TalentSearchPageProps) {
  const params = await searchParams;
  const query = params.q || '';

  return <SearchContainer query={query} category="talent" />;
}

export default withI18n(TalentSearchPage);
