import { useState, useCallback } from 'react';
import {
  useSocketEmit,
  useSocketEvent,
  useChatSocket,
} from '@/components/common/chat-socket-provider';
import {
  ChatRoom,
  CreateChattingResponseDto,
} from '@/app/messages/_types/chat.types';
import { toast } from 'sonner';

interface UseRoomCreationOptions {
  onRoomCreated?: (room: ChatRoom) => void;
  onError?: (error: string) => void;
}

export function useRoomCreation(options: UseRoomCreationOptions = {}) {
  const [isCreating, setIsCreating] = useState(false);
  const { emit } = useSocketEmit();
  const { isConnected } = useChatSocket();

  // Listen for room-created events
  useSocketEvent<CreateChattingResponseDto>('room-created', (newRoom) => {
    setIsCreating(false);

    if (options.onRoomCreated) {
      // Transform the backend response to frontend ChatRoom format
      const transformedRoom: ChatRoom = {
        id: newRoom.room.id,
        name: newRoom.room.name,
        participants: [], // Will be populated when user joins rooms
        unreadCount: 0,
        updatedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        type: 'PROJECT_CHAT', // Default type, can be enhanced later
      };
      options.onRoomCreated(transformedRoom);
    }
  });

  // Test WebSocket connection with a simple event
  useSocketEvent<unknown>('connect', () => {
    console.log('useRoomCreation: WebSocket connected event received');
  });

  // Listen for error events - fix the type to match backend structure
  useSocketEvent<{ message: string; error: string }>('error', (error) => {
    console.error('useRoomCreation: Error event received:', error);
    setIsCreating(false);

    if (options.onError) {
      options.onError(error.message || error.error);
    } else {
      toast.error(error.message || error.error);
    }
  });

  const createRoom = useCallback(
    (
      participants: string[],
      type: 'DIRECT_MESSAGE' | 'GROUP_CHAT' | 'PROJECT_CHAT',
      roomOptions: {
        name?: string;
        description?: string;
        projectId?: string;
      } = {}
    ) => {
      if (!isConnected) {
        console.error('useRoomCreation: WebSocket not connected');
        if (options.onError) {
          options.onError(
            'Not connected to chat server. Please refresh the page.'
          );
        }
        return;
      }

      setIsCreating(true);

      const roomData = {
        participants, // Just send user IDs, backend will fetch user details
        type,
        name: roomOptions.name,
        description: roomOptions.description,
        projectId: roomOptions.projectId,
      };

      emit('create-room', roomData);

      // Add a timeout in case the WebSocket event doesn't come back
      setTimeout(() => {
        if (isCreating) {
          console.warn(
            'useRoomCreation: Room creation timeout - no response received'
          );
          setIsCreating(false);
          if (options.onError) {
            options.onError('Room creation timed out. Please try again.');
          }
        }
      }, 10000); // 10 second timeout
    },
    [emit, isCreating, options.onError, isConnected]
  );

  return {
    createRoom,
    isCreating,
  };
}
