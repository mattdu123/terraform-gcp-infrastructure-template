'use client';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/shadcn/button';
import { Plus, SearchIcon } from 'lucide-react';
import useProjects from '@/lib/hooks/use-projects';
import { ProjectCardList } from './project-card-list';
import { useContext, useEffect, useState } from 'react';
import { Input } from '@/components/ui/shadcn/input';
import { UserWorkspaceContext } from '@/components/account/user-workspace-context';

export function DashboardContainer() {
  const router = useRouter();
  const { isFetching, projectsByRequesterId, fetchProjectByRequesterUserId } =
    useProjects();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const workspace = useContext(UserWorkspaceContext);
  const handlePostJob = () => {
    router.push('/requester/job-post');
  };

  useEffect(() => {
    setDebouncedSearchQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    fetchProjectByRequesterUserId(workspace.user.id, debouncedSearchQuery);
  }, [debouncedSearchQuery]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button
          onClick={handlePostJob}
          className="bg-green-600 hover:bg-green-700 text-white font-medium rounded px-6 py-2 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Post a job
        </Button>
      </div>
      <div className="relative w-full">
        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          placeholder="Search for a project"
          className="w-full pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      <ProjectCardList
        projects={projectsByRequesterId}
        isFetching={isFetching}
      />
    </div>
  );
}
