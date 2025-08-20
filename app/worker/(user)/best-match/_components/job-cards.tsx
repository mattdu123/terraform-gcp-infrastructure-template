'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/shadcn/card';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Heart, ThumbsDown } from 'lucide-react';
import React, { useState } from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/shadcn/tabs';
import { Project } from '@/lib/services/project-service';
import { JobDetailModal } from './job-detail-modal';
import { User } from '@/lib/types/user';

function JobCard({
  job,
  expanded,
  onToggle,
  onCardClick,
}: {
  job: Project;
  expanded: boolean;
  onToggle: () => void;
  onCardClick: () => void;
}) {
  // Truncate description if not expanded
  const truncated = job.description.length > 120 && !expanded;
  const displayDescription = truncated
    ? job.description.slice(0, 120) + '...'
    : job.description;

  const getBudgetDisplay = () => {
    if (job.budgetType === 'HOURLY') {
      return `$${job.hourlyFrom || 0}-${job.hourlyTo || 0}/hr`;
    }
    return `$${job.budget || 0}`;
  };

  return (
    <Card
      className="w-full shadow-md border cursor-pointer hover:shadow-lg transition-shadow"
      onClick={onCardClick}
    >
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div>
          <span className="text-xs text-muted-foreground">
            Posted {new Date(job.createdAt).toLocaleDateString()}
          </span>
          <CardTitle className="text-lg font-semibold mt-1">
            {job.title}
          </CardTitle>
          <div className="text-sm text-orange-600 font-medium mt-1">
            {job.budgetType} · {job.level} · Est. Budget: {getBudgetDisplay()}
          </div>
          {job.isApplied && (
            <Badge
              variant="secondary"
              className="mt-2 bg-green-100 text-green-800 border-green-200"
            >
              Already Applied
            </Badge>
          )}
        </div>
        <div className="flex gap-2 mt-1">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={(e) => {
              e.stopPropagation();
              // Handle thumbs down
            }}
          >
            <ThumbsDown className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={(e) => {
              e.stopPropagation();
              // Handle save
            }}
          >
            <Heart className="w-5 h-5" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-sm text-muted-foreground mb-2">
          {displayDescription}
          {truncated && (
            <span
              className="text-blue-600 cursor-pointer ml-1"
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
            >
              more
            </span>
          )}
          {!truncated && job.description.length > 120 && (
            <span
              className="text-blue-600 cursor-pointer ml-1"
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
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
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          {/* <div className="flex items-center gap-1">
            {job.paymentVerified && (
              <CheckCircle className="w-4 h-4 text-green-500" />
            )}
            {job.paymentVerified ? 'Payment verified' : 'Payment unverified'}
          </div>
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="font-semibold text-base text-black">
              {job.rating}
            </span>
            <span className="text-muted-foreground">({job.spent})</span>
          </div>
          <span>{job.location}</span>
          <span>Proposals: {job.proposals}</span> */}
        </div>
      </CardContent>
    </Card>
  );
}

export function JobCards({
  projects,
  isFetching,
  user,
}: {
  projects: Project[];
  isFetching: boolean;
  user: User;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<Project | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCardClick = (job: Project) => {
    setSelectedJob(job);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedJob(null);
  };

  if (isFetching) {
    return <div className="px-8">Loading...</div>;
  }

  return (
    <>
      <Tabs defaultValue="best-match">
        <TabsList>
          <TabsTrigger
            value="best-match"
            className="data-[state=active]:border-b-2 data-[state=active]:border-black"
          >
            Best Match
          </TabsTrigger>
          <TabsTrigger
            value="most-recent"
            className="data-[state=active]:border-b-2 data-[state=active]:border-black"
          >
            Most Recent
          </TabsTrigger>
          <TabsTrigger
            value="saved-jobs"
            className="data-[state=active]:border-b-2 data-[state=active]:border-black"
          >
            Saved Jobs
          </TabsTrigger>
        </TabsList>
        <TabsContent value="best-match">
          <div className="flex flex-col gap-4">
            {projects.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No result
              </div>
            ) : (
              projects.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  expanded={expandedId === job.id}
                  onToggle={() =>
                    setExpandedId(expandedId === job.id ? null : job.id)
                  }
                  onCardClick={() => handleCardClick(job)}
                />
              ))
            )}
          </div>
        </TabsContent>
        <TabsContent value="most-recent">
          <div className="flex flex-col gap-4">
            {projects.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No result
              </div>
            ) : (
              projects.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  expanded={expandedId === job.id}
                  onToggle={() =>
                    setExpandedId(expandedId === job.id ? null : job.id)
                  }
                  onCardClick={() => handleCardClick(job)}
                />
              ))
            )}
          </div>
        </TabsContent>
        <TabsContent value="saved-jobs">
          <div className="flex flex-col gap-4">
            {projects.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No result
              </div>
            ) : (
              projects.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  expanded={expandedId === job.id}
                  onToggle={() =>
                    setExpandedId(expandedId === job.id ? null : job.id)
                  }
                  onCardClick={() => handleCardClick(job)}
                />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      <JobDetailModal
        job={selectedJob}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        user={user}
      />
    </>
  );
}
