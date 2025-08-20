'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/shadcn/button';
import { ViewProposal } from '@/lib/services/project-service';
// Removed unused import - navigateToRoom is not used in this component
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useRoomCreation } from '@/hooks/useRoomCreation';
// Define the type for our proposal row data
export interface ProposalRowData {
  name: string;
  stats: string;
  qualifications: string;
  details: string;
  originalProposal: ViewProposal;
}

// Component for proposal actions
function ProposalActions({ proposal }: { proposal: ProposalRowData }) {
  const router = useRouter();
  const { createRoom, isCreating } = useRoomCreation({
    onRoomCreated: (newRoom) => {
      console.log('Room created successfully:', newRoom);
      toast.success(
        `Started conversation with ${proposal.originalProposal.firstName}`
      );
      // Navigate to the newly created room
      router.push(`/messages?roomId=${newRoom.id}`);
    },
    onError: (error) => {
      console.error('Room creation error:', error);
      toast.error(error);
    },
  });

  const handleMessage = async () => {
    // const messageCheck = canMessageUser(
    //   user.id,
    //   proposal.originalProposal.userId
    // );

    const messageCheck = { canMessage: true };

    if (!messageCheck.canMessage) {
      toast.error('Cannot send message');
      return;
    }

    try {
      // Create room via WebSocket for real-time updates
      createRoom([proposal.originalProposal.userId], 'PROJECT_CHAT', {
        name: `${proposal.originalProposal.title} Discussion`,
        description: `Chat room for project: ${proposal.originalProposal.title}`,
        projectId: proposal.originalProposal.projectId || '',
      });

      // Navigation will be handled in the onRoomCreated callback
    } catch (error) {
      console.error('Failed to start chat:', error);
      toast.error('Failed to start conversation');
    }
  };

  const handleHire = () => {
    // Handle hire functionality
    console.log('Hire clicked for:', proposal);
    toast.info('Hire functionality coming soon!');
  };

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleMessage}
        disabled={isCreating}
        className="text-green-600 border-green-600 hover:bg-green-50 disabled:opacity-50"
      >
        {isCreating ? 'Starting...' : 'Message'}
      </Button>
      <Button
        size="sm"
        onClick={handleHire}
        className="bg-green-600 hover:bg-green-700 text-white"
      >
        Hire
      </Button>
    </div>
  );
}

export const ViewProposalColumns: ColumnDef<ProposalRowData>[] = [
  {
    accessorKey: 'name',
    header: 'Freelancer',
  },
  {
    accessorKey: 'stats',
    header: 'Stats',
  },
  {
    accessorKey: 'qualifications',
    header: 'Qualifications',
  },
  {
    accessorKey: 'details',
    header: 'Details',
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => {
      return <ProposalActions proposal={row.original} />;
    },
  },
];
