'use client';

import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Card, CardContent, CardTitle } from '@/components/ui/shadcn/card';
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from '@/components/ui/shadcn/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/shadcn/dialog';
import { Input } from '@/components/ui/shadcn/input';
import { Label } from '@/components/ui/shadcn/label';
import { CheckCircle, Edit, Share2, Globe } from 'lucide-react';
import useWorkerProfileData from '@/lib/hooks/use-worker-proifile-data';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { Heading } from '@/components/ui/shadcn/heading';

export function WorkerProfileContainer(props: { worker: string }) {
  const { workerProfile, isLoading, error, workHistory } = useWorkerProfileData(
    props.worker
  );
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState<string>('');
  const [overview, setOverview] = useState<string>('');
  const [skills, setSkills] = useState<string[]>([]);
  const [hourlyRate, setHourlyRate] = useState<number>(0);
  const [isUpdating, setIsUpdating] = useState(false);

  // Update form state when workerProfile data changes
  useEffect(() => {
    if (workerProfile) {
      setTitle(workerProfile.title || '');
      setOverview(workerProfile.overview || '');
      setSkills(workerProfile.skills || []);
      setHourlyRate(workerProfile.hourlyRate || 0);
    }
  }, [workerProfile]);

  const handleSave = async () => {
    if (!props.worker) {
      toast.error('Worker ID is required');
      return;
    }

    setIsUpdating(true);

    try {
      await apiClient.post(`users/workers/${props.worker}`, {
        title,
        overview,
        skills,
        hourlyRate: Number(hourlyRate),
      });
      toast.success('Profile updated successfully!');
      setOpen(false);

      // Invalidate and refetch the worker profile data
      queryClient.invalidateQueries({ queryKey: ['worker', props.worker] });
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to update profile'
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    // Reset form to original values
    if (workerProfile) {
      setTitle(workerProfile.title || '');
      setOverview(workerProfile.overview || '');
      setSkills(workerProfile.skills || []);
      setHourlyRate(workerProfile.hourlyRate || 0);
    }
    setOpen(false);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  console.log('workerProfile', workerProfile);

  return (
    <div className="max-w-3xl mx-auto mt-8">
      {/* Profile Header */}
      <Card className="flex flex-col md:flex-row items-center p-6 gap-6">
        <Avatar className="w-24 h-24">
          <AvatarImage
            src={workerProfile?.profileImage}
            alt={workerProfile?.firstName}
          />
          <AvatarFallback>{workerProfile?.firstName?.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold">
              {workerProfile?.firstName} {workerProfile?.lastName}
            </h2>
            {workerProfile?.isVerified && (
              <CheckCircle className="text-green-500 w-5 h-5" />
            )}
          </div>
          <div className="text-gray-500 flex items-center gap-2 mt-1">
            <Globe className="w-4 h-4" />
            <span>
              {workerProfile?.city && workerProfile?.country
                ? `${workerProfile.city}, ${workerProfile.country}`
                : workerProfile?.country || ''}
              {workerProfile?.localTime ? ` - ${workerProfile.localTime}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            {workerProfile?.isAvailable && (
              <Badge variant="success">Available now</Badge>
            )}
            {workerProfile?.talentBadge === 'RIGING_TALENT' && (
              <Badge variant="secondary">Rising Talent</Badge>
            )}
            {workerProfile?.talentBadge === 'TOP_RATED' && (
              <Badge variant="secondary">Top Rated</Badge>
            )}
            {workerProfile?.talentBadge === 'TOP_RATED_PLUS' && (
              <Badge variant="secondary">Top Rated Plus</Badge>
            )}
            {workerProfile?.talentBadge === 'EXPERT_VETTED' && (
              <Badge variant="secondary">Expert Vetted</Badge>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Button variant="outline" size="sm">
            See public view
          </Button>
          <Button variant="default" size="sm">
            <Link href={`/worker/settings`}>Profile settings</Link>
          </Button>
        </div>
      </Card>

      {/* Stats and Share */}
      <div className="flex flex-col md:flex-row gap-4 mt-6">
        <Card className="flex-1 p-4 flex flex-col gap-2">
          <div className="flex justify-between">
            <div>
              <div className="text-lg font-semibold">
                {workerProfile?.totalEarnings}
              </div>
              <div className="text-xs text-gray-500">Total earnings</div>
            </div>
            <div>
              <div className="text-lg font-semibold">
                {workerProfile?.totalProjects}
              </div>
              <div className="text-xs text-gray-500">Total projects</div>
            </div>
            <div>
              <div className="text-lg font-semibold">
                {workerProfile?.totalHours}
              </div>
              <div className="text-xs text-gray-500">Total hours</div>
            </div>
          </div>
        </Card>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon">
            <Share2 className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Skills and Rate */}
      <Card className="mt-6 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="text-xl font-semibold">
              {workerProfile?.title || 'No title listed'}
            </div>
            <div className="text-lg font-medium mt-1">
              {workerProfile?.skills?.join(' | ') || 'No skills listed'}
            </div>
            <div className="text-lg font-medium mt-1">
              $
              {workerProfile?.hourlyRate
                ? workerProfile.hourlyRate.toFixed(2)
                : '0.00'}
              /hr
            </div>
          </div>
          <div className="flex gap-2">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Edit className="w-5 h-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
                  <DialogDescription>
                    Make changes to your profile information here. Click save
                    when you're done.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="title" className="text-right">
                      Title
                    </Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="overview" className="text-right">
                      Overview
                    </Label>
                    <Input
                      id="overview"
                      value={overview}
                      onChange={(e) => setOverview(e.target.value)}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="skills" className="text-right">
                      Skills
                    </Label>
                    <Input
                      id="skills"
                      value={Array.isArray(skills) ? skills.join(', ') : ''}
                      onChange={(e) =>
                        setSkills(
                          e.target.value.split(',').map((s) => s.trim())
                        )
                      }
                      className="col-span-3"
                      placeholder="e.g., React, TypeScript, Node.js"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="hourlyRate" className="text-right">
                      Hourly Rate
                    </Label>
                    <Input
                      id="hourlyRate"
                      type="number"
                      value={hourlyRate || ''}
                      onChange={(e) => setHourlyRate(Number(e.target.value))}
                      className="col-span-3"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isUpdating}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={isUpdating}>
                    {isUpdating ? 'Saving...' : 'Save changes'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        <div className="mt-4 text-gray-700">{workerProfile?.overview}</div>
      </Card>

      {/* Work History */}
      <Card className="mt-6 p-6">
        <CardTitle>Work History</CardTitle>
        <CardContent>
          {workHistory?.workHistory.map((history) => {
            const start = new Date(history.startDate);
            const end = history.endDate ? new Date(history.endDate) : null;
            const options = {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            } as const;

            return (
              <div key={history.id}>
                <Heading level={5}>{history.projectName}</Heading>
                <Heading level={6}>
                  {start.toLocaleDateString('en-US', options)}
                  {end && ` - ${end.toLocaleDateString('en-US', options)}`}
                </Heading>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
