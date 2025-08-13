'use client';
import useProjects from '@/lib/hooks/use-projects';
import { useEffect, useState } from 'react';
import { WorkerInviteList } from './worker-invite-list';
import { Input } from '@/components/ui/shadcn/input';
import { CalendarIcon, DollarSignIcon } from 'lucide-react';
import { Button } from '@/components/ui/shadcn/button';
import * as RadixSwitch from '@radix-ui/react-switch';
import { Stepper } from './stepper';
import {
  CardHeader,
  CardTitle,
  CardContent,
  Card,
} from '@/components/ui/shadcn/card';
import { Badge } from '@/components/ui/shadcn/badge';
import { Separator } from '@/components/ui/shadcn/separator';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/shadcn/avatar';
import { Skeleton } from '@/components/ui/shadcn/skeleton';
import { Heading } from '@/components/ui/shadcn/heading';
import { ViewProposals } from './view-proposals';

export function JobDetailsContainer({
  projectId,
  action,
}: {
  projectId: string;
  action: string;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [currentStep, setCurrentStep] = useState(action); // Start with "INVITE FREELANCERS" step

  const {
    getProjectById,
    workersNotInvitedByRequester,
    getWorkersNotInvitedByRequester,
    isWorkerFetching,
    projectById,
  } = useProjects();

  useEffect(() => {
    getProjectById(projectId);
  }, [projectId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (currentStep === 'invite_freelancers') {
      getWorkersNotInvitedByRequester(debouncedSearchQuery);
    }
  }, [debouncedSearchQuery, currentStep]);

  const steps = [
    {
      index: 'view_job_post',
      label: 'VIEW JOB POST',
      sublabel: 'View the job post',
    },
    {
      index: 'invite_freelancers',
      label: 'INVITE FREELANCERS',
      sublabel: 'Invite freelancers to the job',
    },
    {
      index: 'view_proposals',
      label: 'REVIEW PROPOSALS',
      sublabel: 'Review proposals from freelancers',
    },
    { index: 'hire', label: 'HIRE', sublabel: 'Hire the freelancer' },
  ];

  const handleStepClick = (stepIndex: string) => {
    setCurrentStep(stepIndex);
  };

  // Step 1: View Job Post
  const ViewJobPostStep = () => (
    <Card>
      <CardHeader>
        <CardTitle>Job Details</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Title Section */}
        <div className="space-y-2">
          {projectById?.title ? (
            <Heading level={3} className="text-lg">
              {projectById.title}
            </Heading>
          ) : (
            <Skeleton className="h-6 w-3/4" />
          )}
        </div>

        <Separator />

        {/* Description Section */}
        <div className="space-y-2">
          {projectById?.description ? (
            <Heading level={5}>{projectById.description}</Heading>
          ) : (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </div>
          )}
        </div>

        <Separator />

        {/* Budget and Timeline Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Heading level={6} className="flex items-center gap-2">
              <DollarSignIcon className="w-5 h-5 text-green-500" />
              Budget
            </Heading>
            {projectById?.budget ? (
              <div className="border-1 border-black rounded-lg p-3">
                <Heading level={5}>${projectById.budget}</Heading>
                <Heading level={5}>Total project budget</Heading>
              </div>
            ) : (
              <Skeleton className="h-16 w-full" />
            )}
          </div>

          <div className="space-y-2">
            <Heading level={6} className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-blue-500" />
              Timeline
            </Heading>
            {projectById?.deadline ? (
              <div className="border-1 border-black rounded-lg p-3">
                <Heading level={5}>
                  {new Date(projectById.deadline).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </Heading>
                <Heading level={5}>Project deadline</Heading>
              </div>
            ) : (
              <Skeleton className="h-16 w-full" />
            )}
          </div>
        </div>

        <Separator />

        {/* Required Skills Section */}
        <div className="space-y-3">
          <Heading level={6}>Required Skills</Heading>
          {projectById?.requiredSkills ? (
            <div className="flex flex-wrap gap-2">
              {projectById.requiredSkills.map(
                (skill: string, index: number) => (
                  <Badge key={index} variant="outline">
                    {skill}
                  </Badge>
                )
              )}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-14" />
              <Skeleton className="h-6 w-18" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  // Step 2: Invite Freelancers
  const InviteFreelancersStep = () => (
    <Card>
      <CardHeader>
        <CardTitle>Invite Freelancers</CardTitle>
        <p>Search and invite qualified freelancers to your project</p>
      </CardHeader>
      <CardContent>
        {/* Search and Filter Section */}
        <Card className="border-none">
          <CardContent className="p-4">
            <div className="flex items-center gap-4 w-full">
              <div className="relative flex-1">
                <Input
                  type="text"
                  placeholder="Search for freelancers by skills, name, or expertise..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Separator orientation="vertical" />

              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="text-green-400 border-green-400"
                >
                  Available now
                </Badge>
                <RadixSwitch.Root
                  className="w-10 h-6 bg-gray-700 rounded-full relative data-[state=checked]:bg-green-600 outline-none cursor-pointer transition-colors"
                  id="available-now"
                >
                  <RadixSwitch.Thumb className="block w-4 h-4 bg-white rounded-full shadow absolute left-1 top-1 transition-transform data-[state=checked]:translate-x-4" />
                </RadixSwitch.Root>
              </div>

              <Button
                variant="outline"
                className="border-[#444] hover:bg-[#1a1f23]"
              >
                Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Worker List Section */}
        <WorkerInviteList
          workers={workersNotInvitedByRequester?.workers || []}
          isFetching={isWorkerFetching}
          projectId={projectId}
        />
      </CardContent>
    </Card>
  );

  // Step 3: Review Proposals

  // Step 4: Hire
  const HireStep = () => (
    <Card>
      <CardHeader>
        <CardTitle>Hire Freelancer</CardTitle>
        <Heading level={5}>Complete the hiring process</Heading>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Selected Freelancer Card */}
        <Card>
          <CardHeader>
            <CardTitle>Selected Freelancer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="w-12 h-12">
                <AvatarImage src="/placeholder-avatar.jpg" alt="Freelancer" />
                <AvatarFallback className="bg-gray-600 text-white">
                  FL
                </AvatarFallback>
              </Avatar>
              <div>
                <Heading level={5}>Freelancer Name</Heading>
                <Heading level={5}>⭐ 4.9 (127 reviews)</Heading>
              </div>
            </div>

            <Separator className="bg-[#333] mb-4" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Heading level={5}>Proposed Budget</Heading>
                <Badge variant="success" className="text-lg font-semibold">
                  $500
                </Badge>
              </div>
              <div className="space-y-1">
                <Heading level={5}>Estimated Timeline</Heading>
                <Badge variant="info" className="text-lg font-semibold">
                  5 days
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contract Terms */}
        <Card>
          <CardHeader>
            <CardTitle>Contract Terms</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Heading level={5}>Project Milestones</Heading>
              <textarea
                className="w-full p-3 border-1 border-black rounded-lg placeholder-gray-500 resize-none"
                rows={3}
                placeholder="Define project milestones and payment schedule..."
              />
            </div>

            <Separator className="bg-[#333]" />

            <div className="flex gap-4">
              <Button className="bg-green-600 hover:bg-green-700 flex-1">
                Send Contract
              </Button>
              <Button variant="outline" className="flex-1">
                Start Chat
              </Button>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 'view_job_post':
        return <ViewJobPostStep />;
      case 'invite_freelancers':
        return <InviteFreelancersStep />;
      case 'view_proposals':
        return <ViewProposals id={projectId} />;
      case 'hire':
        return <HireStep />;
      default:
        return <InviteFreelancersStep />;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Progress Bar/Stepper */}
      <div className="w-full bg-transparent rounded-lg flex items-center justify-between border-1 border-gray-200 p-[2px]">
        <Stepper
          steps={steps}
          currentStep={
            steps.findIndex((step) => step.index.toString() === currentStep) + 1
          }
          onStepClick={(stepIndex) => handleStepClick(stepIndex)}
        />
      </div>

      {/* Dynamic Step Content */}
      <div>{renderStepContent()}</div>
    </div>
  );
}
