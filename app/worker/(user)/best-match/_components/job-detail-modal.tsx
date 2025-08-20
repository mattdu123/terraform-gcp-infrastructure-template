'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/shadcn/dialog';
import { Button } from '@/components/ui/shadcn/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/shadcn/tooltip';
import {
  Heart,
  ExternalLink,
  Flag,
  Clock,
  Calendar,
  Settings,
  DollarSign,
  CheckCircle,
  Star,
  ArrowLeft,
  HelpCircle,
} from 'lucide-react';
import { Project } from '@/lib/services/project-service';

import { User } from '@/lib/types/user';
import { IdentityVerificationStatus } from '@/lib/enums';

interface JobDetailModalProps {
  job: Project | null;
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

export function JobDetailModal({
  job,
  isOpen,
  onClose,
  user,
}: JobDetailModalProps) {
  if (!job) return null;

  const formatTimeAgo = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMs = now.getTime() - date.getTime();
      const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
      const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
      const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

      if (diffInMinutes < 60) {
        return `${diffInMinutes} minutes ago`;
      } else if (diffInHours < 24) {
        return `${diffInHours} hours ago`;
      } else if (diffInDays < 7) {
        return `${diffInDays} days ago`;
      } else {
        return date.toLocaleDateString();
      }
    } catch {
      return 'Recently';
    }
  };

  const getBudgetDisplay = () => {
    if (job.budgetType === 'HOURLY') {
      return `$${job.hourlyFrom || 0}-${job.hourlyTo || 0}/hr`;
    }
    return `$${job.budget || 0}`;
  };

  const getWorkloadDisplay = () => {
    if (job.estimatedHours) {
      return `Less than ${Math.ceil(job.estimatedHours / 8)} hrs/week`;
    }
    return 'Flexible';
  };

  const getDurationDisplay = () => {
    if (job.deadline) {
      const days = Math.ceil(
        (new Date(job.deadline).getTime() - new Date().getTime()) /
          (1000 * 60 * 60 * 24)
      );
      if (days <= 30) return 'Less than 1 month';
      if (days <= 90) return '1 to 3 months';
      return '3+ months';
    }
    return 'Flexible';
  };

  // Check if user's identity verification is completed
  const isIdentityVerificationCompleted = () => {
    return (
      user.identityVerificationStatus === IdentityVerificationStatus.APPROVED ||
      user.identityVerificationStatus === IdentityVerificationStatus.COMPLETED
    );
  };

  // Get the appropriate button text and disabled state
  const getApplyButtonProps = () => {
    if (job.isApplied) {
      return {
        text: 'Already Applied',
        disabled: true,
        tooltip: 'You have already applied to this job',
      };
    }

    if (!isIdentityVerificationCompleted()) {
      return {
        text: 'Complete Identity Verification',
        disabled: true,
        tooltip:
          'You must complete identity verification before applying to jobs',
      };
    }

    return {
      text: 'Apply now',
      disabled: false,
      tooltip: '',
    };
  };

  const applyButtonProps = getApplyButtonProps();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center gap-4 pb-4 border-b">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <DialogTitle className="text-xl font-semibold">
              {job.title}
            </DialogTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Posted {formatTimeAgo(job.createdAt)}
            </p>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Summary */}
            <div>
              <h3 className="font-semibold text-lg mb-2">Summary</h3>
              <p className="text-muted-foreground leading-relaxed">
                {job.description}
              </p>
            </div>

            {/* Job Requirements */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Job Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{getWorkloadDisplay()}</p>
                    <p className="text-sm text-muted-foreground">Workload</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{getDurationDisplay()}</p>
                    <p className="text-sm text-muted-foreground">Duration</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Settings className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{job.level}</p>
                    <p className="text-sm text-muted-foreground">
                      Experience Level
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{getBudgetDisplay()}</p>
                    <p className="text-sm text-muted-foreground">
                      {job.budgetType === 'HOURLY' ? 'Hourly Rate' : 'Budget'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Project Type */}
            <div>
              <p className="text-sm text-muted-foreground">
                <strong>Project Type:</strong>{' '}
                {job.budgetType === 'HOURLY'
                  ? 'Ongoing project'
                  : 'One-time project'}
              </p>
            </div>

            {/* Skills and Expertise */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Skills and Expertise</h3>
              <div>
                <h4 className="font-medium text-base mb-3">Mandatory skills</h4>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Preferred qualifications */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">
                Preferred qualifications
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm">Talent Type:</span>
                  <span className="text-sm font-medium">Independent</span>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">English level:</span>
                  <span className="text-sm font-medium">Conversational</span>
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </div>
              </div>
            </div>

            {/* Activity on this job */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Activity on this job</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm">Proposals:</span>
                  <span className="text-sm font-medium">50+</span>
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">Last viewed by client:</span>
                  <span className="text-sm font-medium">3 weeks ago</span>
                  <HelpCircle className="w-4 h-4 text-gray-400" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">Interviewing:</span>
                  <span className="text-sm font-medium">3</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">Invites sent:</span>
                  <span className="text-sm font-medium">6</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">Unanswered invites:</span>
                  <span className="text-sm font-medium">2</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-between"
                onClick={() => window.open(`/job/${job.id}`, '_blank')}
              >
                <span>Open Project in a new window</span>
                <ExternalLink className="w-4 h-4" />
              </Button>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={applyButtonProps.disabled}
                      onClick={() => {
                        if (applyButtonProps.disabled) return;

                        // Pass job data via URL parameters
                        const jobData = encodeURIComponent(
                          JSON.stringify({
                            id: job.id,
                            title: job.title,
                            description: job.description,
                            budget: job.budget,
                            budgetType: job.budgetType,
                            hourlyFrom: job.hourlyFrom,
                            hourlyTo: job.hourlyTo,
                            level: job.level,
                            requiredSkills: job.requiredSkills,
                            createdAt: job.createdAt,
                            deadline: job.deadline,
                            estimatedHours: job.estimatedHours,
                            isApplied: job.isApplied,
                          })
                        );
                        window.open(
                          `/job/${job.id}/apply?jobData=${jobData}`,
                          '_self'
                        );
                      }}
                    >
                      {applyButtonProps.text}
                    </Button>
                  </TooltipTrigger>
                  {applyButtonProps.tooltip && (
                    <TooltipContent>
                      <p>{applyButtonProps.tooltip}</p>
                    </TooltipContent>
                  )}
                </Tooltip>
              </TooltipProvider>
              <Button variant="outline" className="w-full">
                <Heart className="w-4 h-4 mr-2" />
                Save job
              </Button>
              <Button
                variant="ghost"
                className="w-full text-muted-foreground justify-start"
              >
                <Flag className="w-4 h-4 mr-2" />
                Flag as inappropriate
              </Button>
            </div>

            {/* Connects Information */}
            {/* <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium mb-1">
                Send a proposal for: <span className="text-blue-600">18 Connects</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Available Connects: <span className="font-medium">187</span>
              </p>
            </div> */}

            {/* About the Client */}
            <div className="space-y-4">
              <h4 className="font-semibold">About the client</h4>

              {/* Verification Status */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Payment method verified</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Phone number verified</span>
                </div>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <span className="font-semibold">5.0</span>
                <span className="text-sm text-muted-foreground">
                  (5.00 of 2 reviews)
                </span>
              </div>

              {/* Location and Time */}
              <div className="text-sm text-muted-foreground">
                <p>USA</p>
                <p>Marina Del Rey 12:21 AM</p>
              </div>

              {/* Job Posting History */}
              <div className="text-sm space-y-1">
                <p>
                  <strong>2 jobs posted</strong>
                </p>
                <p>100% hire rate, 3 open jobs</p>
                <p>$230 total spent</p>
                <p>2 hires, 0 active</p>
                <p>$20.00 /hr avg hourly rate paid</p>
                <p>10 hours</p>
                <p>Small company (2-9 people)</p>
                <p>Member since Jan 8, 2025</p>
              </div>
            </div>

            {/* Job Link */}
            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">Job link</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
