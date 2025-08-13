'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { MoreVertical } from 'lucide-react';
import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';

// You may need to implement or import a DropdownMenu component
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/shadcn/dropdown-menu';

import { Project } from '@/lib/services/project-service';
import { useProjectActions } from '@/hooks/useProjectActions';

function ProjectCard({
  job,
  expanded,
  onToggle,
}: {
  job: Project;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { handleAction, isLoading } = useProjectActions();
  const truncated = job.description.length > 120 && !expanded;
  const displayDescription = truncated
    ? job.description.slice(0, 120) + '...'
    : job.description;

  // Enhanced menu click handler with loading states
  const handleMenuClick = (action: string) => {
    handleAction(action, job.id);
  };

  return (
    <Card className="w-full shadow-md border">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div>
          <span className="text-xs text-muted-foreground">
            Posted{' '}
            {formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}
          </span>
          <CardTitle className="text-lg font-semibold mt-1">
            {job.title} -{' '}
            {<div className="text-xs text-muted-foreground">{job.status}</div>}
          </CardTitle>
          <div className="text-sm text-orange-600 font-medium mt-1">
            {job.budgetType} · {job.level} · Est. Budget: {job.budget}
          </div>
        </div>
        <div className="flex gap-2 mt-1">
          {/* Dropdown menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <MoreVertical className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem
                onClick={() => handleMenuClick('view_proposals')}
                disabled={isLoading === 'view_proposals'}
              >
                {isLoading === 'view_proposals'
                  ? 'Loading...'
                  : 'View proposals'}
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={
                  job.status === 'COMPLETED' ||
                  job.status === 'CANCELLED' ||
                  isLoading === 'invite_freelancers'
                }
                onClick={() => handleMenuClick('invite_freelancers')}
              >
                {isLoading === 'invite_freelancers'
                  ? 'Loading...'
                  : 'Invite freelancers'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleMenuClick('make_private')}
                disabled={isLoading === 'make_private'}
              >
                {isLoading === 'make_private' ? 'Loading...' : 'Make private'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleMenuClick('upgrade_featured')}
                disabled={isLoading === 'upgrade_featured'}
              >
                {isLoading === 'upgrade_featured'
                  ? 'Loading...'
                  : 'Upgrade to featured'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleMenuClick('view_job_posting')}
                disabled={isLoading === 'view_job_posting'}
              >
                {isLoading === 'view_job_posting'
                  ? 'Loading...'
                  : 'View job posting'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleMenuClick('edit_posting')}
                disabled={isLoading === 'edit_posting'}
              >
                {isLoading === 'edit_posting' ? 'Loading...' : 'Edit posting'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleMenuClick('reuse_posting')}
                disabled={isLoading === 'reuse_posting'}
              >
                {isLoading === 'reuse_posting' ? 'Loading...' : 'Reuse posting'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleMenuClick('remove_posting')}
                disabled={isLoading === 'remove_posting'}
                className="text-red-600 focus:text-red-600"
              >
                {isLoading === 'remove_posting'
                  ? 'Loading...'
                  : 'Remove posting'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleMenuClick('duplicate_project')}
                disabled={isLoading === 'duplicate_project'}
              >
                {isLoading === 'duplicate_project'
                  ? 'Loading...'
                  : 'Duplicate project'}
              </DropdownMenuItem>
              {job.status === 'IN_PROGRESS' && (
                <DropdownMenuItem
                  onClick={() => handleMenuClick('pause_project')}
                  disabled={isLoading === 'pause_project'}
                  className="text-orange-600 focus:text-orange-600"
                >
                  {isLoading === 'pause_project'
                    ? 'Loading...'
                    : 'Pause project'}
                </DropdownMenuItem>
              )}
              {job.status === 'IN_PROGRESS' && (
                <DropdownMenuItem
                  onClick={() => handleMenuClick('reactivate_project')}
                  disabled={isLoading === 'reactivate_project'}
                  className="text-green-600 focus:text-green-600"
                >
                  {isLoading === 'reactivate_project'
                    ? 'Loading...'
                    : 'Reactivate project'}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-muted-foreground mb-2">
          {displayDescription}
          {truncated && (
            <span
              className="text-blue-600 cursor-pointer ml-1"
              onClick={onToggle}
            >
              more
            </span>
          )}
          {!truncated && job.description.length > 120 && (
            <span
              className="text-blue-600 cursor-pointer ml-1"
              onClick={onToggle}
            >
              less
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          {job.requiredSkills.map((skill) => (
            <Badge key={skill}>{skill}</Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default ProjectCard;

export function ProjectCardList({
  projects,
  isFetching,
}: {
  projects: Project[];
  isFetching: boolean;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (isFetching) {
    return <div className="px-8">Loading...</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      {projects.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">No result</div>
      ) : (
        projects.map((job) => (
          <ProjectCard
            key={job.id}
            job={job}
            expanded={expandedId === job.id}
            onToggle={() =>
              setExpandedId(expandedId === job.id ? null : job.id)
            }
          />
        ))
      )}
    </div>
  );
}
