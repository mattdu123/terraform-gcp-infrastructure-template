'use client';

import { Card } from '@/components/ui/shadcn/card';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/shadcn/avatar';
import { Button } from '@/components/ui/shadcn/button';
import { Pencil } from 'lucide-react';
import useRequesterProfileData from '@/lib/hooks/use-requester-profile-data';

export function RequesterProfileContainer(props: { requester: string }) {
  const { requesterProfile, isLoading, error } = useRequesterProfileData(
    props.requester
  );

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  console.log('requesterProfile', requesterProfile);

  return (
    <div className="max-w-3xl mx-auto mt-8">
      <h1 className="text-2xl font-bold mb-1">My Info</h1>
      <p className="text-gray-500 mb-6">This is a client account</p>

      {/* Account Section */}
      <Card className="mb-6 p-6" title="My Info">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={''} alt={requesterProfile?.firstName} />
              <AvatarFallback>
                {requesterProfile?.firstName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold text-lg">
                {requesterProfile?.firstName} {requesterProfile?.lastName}
              </div>
              <div className="text-xs text-gray-500">
                {requesterProfile?.country}
              </div>
              <div className="text-sm">{requesterProfile?.email}</div>
            </div>
          </div>
          <Button variant="outline" size="icon" aria-label="Edit Account">
            <Pencil className="w-5 h-5" />
          </Button>
        </div>
      </Card>

      {/* Company Details Section */}
      <Card className="p-6" title="Company Details">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={''} alt={requesterProfile?.firstName} />
              <AvatarFallback>
                {requesterProfile?.firstName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold text-lg">
                {requesterProfile?.companyName || 'No company name listed'}
              </div>
            </div>
          </div>
          <Button
            variant="outline"
            size="icon"
            aria-label="Edit Company Details"
          >
            <Pencil className="w-5 h-5" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
