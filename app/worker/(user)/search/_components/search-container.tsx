'use client';

import useProjects from '@/lib/hooks/use-projects';
import useWorkerSearchData from '@/lib/hooks/use-worker-search-data';
import { useState } from 'react';

import { useEffect } from 'react';
import { WorkerList } from '../../_components/worker-list';
import { JobCards } from '../../best-match/_components/job-cards';

export function SearchContainer(props: { query: string; category: string }) {
  const { query, category } = props;
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const { isFetching, projects, fetchProjects } = useProjects();
  const { isWorkerFetching, workers, fetchWorkers } = useWorkerSearchData();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(query);
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    fetchWorkers(debouncedSearchQuery);
  }, [debouncedSearchQuery]);

  useEffect(() => {
    fetchProjects(debouncedSearchQuery);
  }, [debouncedSearchQuery]);

  return (
    <div>
      <div className="flex flex-col gap-4 p-4">
        {category === 'projects' && (
          <JobCards projects={projects} isFetching={isFetching} />
        )}
        {category === 'talent' && (
          <WorkerList workers={workers} isFetching={isWorkerFetching} />
        )}
      </div>
    </div>
  );
}
