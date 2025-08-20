'use client';
import { Input } from '@/components/ui/shadcn/input';
import { SearchIcon } from 'lucide-react';
import { JobCards } from './job-cards';
import { useEffect, useState } from 'react';
import useProjects from '@/lib/hooks/use-projects';
import { User } from '@/lib/types/user';

export function JobCardContainer({ user }: { user: User }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const { isFetching, projects, fetchProjects } = useProjects();

  // Debounce search query to avoid excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch projects when debounced search query changes
  useEffect(() => {
    fetchProjects(debouncedSearchQuery);
  }, [debouncedSearchQuery]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="relative w-full">
        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Search for a job"
          className="w-full pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      <JobCards projects={projects} isFetching={isFetching} user={user} />
    </div>
  );
}
