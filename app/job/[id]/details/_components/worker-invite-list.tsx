'use client';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/shadcn/avatar';
import { Badge } from '@/components/ui/shadcn/badge';
import { Button } from '@/components/ui/shadcn/button';
import { Card, CardContent } from '@/components/ui/shadcn/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/shadcn/dialog';
import { Textarea } from '@/components/ui/shadcn/textarea';
import { Heart, MessageSquare } from 'lucide-react';
import { WorkerProfile } from '@/lib/services/userService';
import { useState } from 'react';
import { Heading } from '@/components/ui/shadcn/heading';
import { projectService } from '@/lib/services/project-service';

export function WorkerInviteList({
  workers,
  isFetching,
  projectId,
}: {
  workers: WorkerProfile[];
  isFetching: boolean;
  projectId: string;
}) {
  return (
    <div>
      {isFetching ? (
        <div>Loading...</div>
      ) : workers.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">No result</div>
      ) : (
        workers.map((worker) => (
          <WorkerInviteCard
            key={worker.id}
            worker={worker}
            projectId={projectId}
          />
        ))
      )}
    </div>
  );
}

function WorkerInviteCard({
  worker,
  projectId,
}: {
  worker: WorkerProfile;
  projectId: string;
}) {
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteMessage, setInviteMessage] = useState(
    `Hello! Eko\n\nI'd like to invite you to take a look at the job I've posted.\n\nPlease submit a proposal if you're available and interested.\n\nMalthi M.`
  );
  const [invitesLeft, setInvitesLeft] = useState(3);
  const [isInvited, setIsInvited] = useState(false);

  const handleSendInvitation = async () => {
    // Here you would typically send the invitation to your backend
    console.log(
      'Sending invitation to:',
      worker.firstName,
      worker.id,
      'with message:',
      inviteMessage
    );
    try {
      await projectService.inviteWorkerToProject(
        projectId,
        worker.id,
        inviteMessage
      );
      setInvitesLeft((prev) => prev - 1);
      setIsInvited(true);
      setIsInviteModalOpen(false);
      // You could show a success toast here
    } catch (error) {
      console.error('Error sending invitation:', error);
    }
  };

  return (
    <>
      <Card className="mb-4 shadow-sm">
        <CardContent className="p-6">
          <div className="flex justify-between items-start gap-6">
            {/* Left Section - Profile Info */}
            <div className="flex gap-4 flex-1">
              {/* Profile Image */}
              <div className="flex-shrink-0">
                <Avatar className="w-16 h-16">
                  <AvatarImage
                    src={worker.profileImage}
                    alt={worker.firstName}
                  />
                  <AvatarFallback>{worker.firstName?.charAt(0)}</AvatarFallback>
                </Avatar>
              </div>

              {/* Profile Details */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-lg">
                    {worker.firstName} {worker.lastName?.charAt(0)}.
                  </h3>
                  {/* Boosted Badge */}
                  <Badge
                    variant="secondary"
                    className="bg-purple-100 text-purple-700 text-xs"
                  >
                    ⚡ Boosted
                  </Badge>
                </div>

                <p className="text-gray-600 mb-1">{worker.title}</p>
                <p className="text-gray-500 text-sm mb-3">{worker.country}</p>

                <div className="flex items-center gap-4 text-sm mb-3">
                  <span className="font-semibold">${worker.hourlyRate}/hr</span>
                  <div className="flex items-center gap-1">
                    <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <span>84% Job Success</span>
                  </div>
                  <span>$10K+ earned</span>
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {worker.skills.slice(0, 3).map((skill) => (
                    <Badge key={skill} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {worker.skills.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{worker.skills.length - 3}
                    </Badge>
                  )}
                </div>

                {/* Overview */}
                <p className="text-sm text-gray-700 line-clamp-2 mb-2">
                  {worker.overview}
                </p>

                {/* Related Jobs */}
                <p className="text-sm">
                  <span className="font-semibold">
                    {worker.firstName} {worker.lastName?.charAt(0)}.
                  </span>{' '}
                  has worked{' '}
                  <a href="#" className="text-green-600 underline">
                    2 jobs related to your search.
                  </a>
                </p>
              </div>
            </div>

            {/* Right Section - Action Buttons */}
            <div className="flex flex-row gap-2 items-center">
              <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 rounded-full border border-gray-300 hover:bg-gray-50"
              >
                <Heart className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                className="min-w-[80px] border-green-600 text-green-600 hover:bg-green-50"
              >
                Hire
              </Button>
              <Button
                onClick={() => setIsInviteModalOpen(true)}
                disabled={isInvited}
                className="min-w-[100px] bg-green-600 hover:bg-green-700 text-white disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isInvited ? 'Invited' : 'Invite to Job'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Invite Modal */}
      <Dialog open={isInviteModalOpen} onOpenChange={setIsInviteModalOpen}>
        {/* Header */}
        <DialogHeader>
          <DialogTitle></DialogTitle>
        </DialogHeader>
        <DialogContent>
          {/* Worker Info */}
          <div className="flex items-center gap-3 mb-6">
            <Avatar className="w-12 h-12">
              <AvatarImage src={worker.profileImage} alt={worker.firstName} />
              <AvatarFallback>{worker.firstName?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <Heading level={3}>
                {worker.firstName} {worker.lastName?.charAt(0)}.
              </Heading>
              <Heading level={6}>{worker.title}</Heading>
            </div>
          </div>

          {/* Message Section */}
          <div className="mb-6">
            <Heading level={4}>Message</Heading>
            <Textarea
              value={inviteMessage}
              onChange={(e) => setInviteMessage(e.target.value)}
              placeholder="Enter your message..."
            />
            <Button
              variant="outline"
              className="mt-2"
              onClick={() =>
                setInviteMessage(
                  `Hello! Eko\n\nI'd like to invite you to take a look at the job I've posted.\n\nPlease submit a proposal if you're available and interested.\n\nMalthi M.`
                )
              }
            >
              Revert to a default message
            </Button>
          </div>

          {/* Consultation Section */}
          <div className="mb-6">
            <Heading level={6}>
              Want to talk to {worker.firstName} about your project?
            </Heading>
            <Button variant="outline" className="flex items-center gap-1">
              <MessageSquare className="w-4 h-4" />
              <Heading level={6}>Schedule a consultation</Heading>
            </Button>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-700">
            <Heading level={6}>
              You have{' '}
              <span className="text-green-400 font-semibold">
                {invitesLeft}
              </span>{' '}
              invites left
            </Heading>
            <Button
              onClick={handleSendInvitation}
              className="bg-green-600 hover:bg-green-700 text-white px-6"
            >
              Send Invitation
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
