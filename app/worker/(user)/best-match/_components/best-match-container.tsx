'use client';

import { useContext } from 'react';
import { UserWorkspaceContext } from '@/components/account/user-workspace-context';
import { JobCardContainer } from './job-card-container';
import { WorkerSideBar } from './worker-side-bar';

export function BestMatchContainer() {
  const workspace = useContext(UserWorkspaceContext);
  console.log('workspace', workspace.user.identityVerificationStatus);

  return (
    <div className="flex flex-row gap-4">
      <div className="flex-3 w-full">
        <JobCardContainer user={workspace.user} />
      </div>
      <div className="flex-1 w-full">
        <WorkerSideBar user={workspace.user} />
      </div>
    </div>
  );
}
