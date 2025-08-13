'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/shadcn/button';
import { ViewProposal } from '@/lib/services/project-service';
import {
  initiateChatWithFreelancer,
  navigateToRoom,
} from '@/app/messages/_utils/chat.utils';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { useSocketEmit } from '@/components/common/chat-socket-provider';
import {
  useChatSocket,
  useSocketEvent,
} from '@/components/common/chat-socket-provider';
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
  const [isMessageLoading, setIsMessageLoading] = useState(false);
  const { emit } = useSocketEmit();
  const { isConnected, isConnecting, error, connect } = useChatSocket();

  // Listen for test connection response
  useSocketEvent('test-connection-response', (data) => {
    console.log('Frontend: Received test-connection-response:', data);
    toast.success('Socket connection test successful!');
  });

  // Test socket connection
  const testSocketConnection = () => {
    console.log('Testing socket connection...');
    console.log('Socket connected:', isConnected);
    console.log('Socket connecting:', isConnecting);
    console.log('Socket error:', error);

    if (isConnected) {
      console.log('Emitting test-connection event');
      emit('test-connection');
    } else {
      console.warn('Socket not connected for testing');
      // Try to connect manually
      console.log('Attempting manual connection...');
      connect();
    }
  };

  const handleMessage = async () => {
    console.log('proposal', proposal.originalProposal.userId);
    console.log('Socket connected:', isConnected);

    // const messageCheck = canMessageUser(
    //   user.id,
    //   proposal.originalProposal.userId
    // );
    const messageCheck = { canMessage: true };

    if (!messageCheck.canMessage) {
      toast.error('Cannot send message');
      return;
    }

    setIsMessageLoading(true);

    try {
      const roomId = await initiateChatWithFreelancer(
        proposal.originalProposal.userId,
        proposal.originalProposal.firstName,
        {
          projectId: proposal.originalProposal.projectId || '',
          projectName: proposal.originalProposal.title || '',
        },
        {
          onRoomReady: (roomId: string) => {
            console.log('Room ready:', roomId);
            toast.success(
              `Started conversation with ${proposal.originalProposal.firstName}`
            );
          },
          onError: (error: string) => {
            console.error('Room creation error:', error);
            toast.error(error);
          },
          onNavigate: (roomId: string) => {
            // Navigate to messages page and set active room with socket emit
            console.log(
              'Navigating to room with socket connected:',
              isConnected
            );

            if (isConnected) {
              navigateToRoom(roomId, router, emit);
            } else {
              console.warn(
                'Socket not connected, navigating without socket emit'
              );
              navigateToRoom(roomId, router);
            }
          },
        }
      );

      if (!roomId) {
        toast.error('Failed to create chat room');
      }
    } catch (error) {
      console.error('Failed to start chat:', error);
      toast.error('Failed to start conversation');
    } finally {
      setIsMessageLoading(false);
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
        disabled={isMessageLoading}
        className="text-green-600 border-green-600 hover:bg-green-50 disabled:opacity-50"
      >
        {isMessageLoading ? 'Starting...' : 'Message'}
      </Button>
      <Button
        size="sm"
        onClick={handleHire}
        className="bg-green-600 hover:bg-green-700 text-white"
      >
        Hire
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={testSocketConnection}
        className="text-blue-600 border-blue-600 hover:bg-blue-50"
      >
        Test Socket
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
