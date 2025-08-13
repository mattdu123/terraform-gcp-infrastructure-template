'use client';

import { ViewProposalColumns } from './view-proposal-column';
import useGetProposals from '@/lib/hooks/use-get-proposals';
import { useEffect } from 'react';
import { ProposalTable } from './proposal-table';

export const ViewProposals = ({ id }: { id: string }) => {
  const { proposals, isLoading, fetchProposals } = useGetProposals(id);
  console.log(proposals);

  useEffect(() => {
    fetchProposals();
  }, [fetchProposals]);

  if (isLoading) return <div>Loading...</div>;

  const data = proposals.map((proposal) => ({
    name: `${proposal.firstName} - ${proposal.country} - ${proposal.title}`,
    stats: `${proposal.completedJobs} completed jobs • ${proposal.totalHours} total hours`,
    qualifications: proposal.skills.join(', '),
    details: `$${proposal.hourlyRate}/hr - ${proposal.proposal}`,
    originalProposal: proposal, // Keep reference to original data for actions
  }));

  return <ProposalTable data={data} columns={ViewProposalColumns} />;
};
