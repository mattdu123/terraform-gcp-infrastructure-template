'use client';

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from 'react';
import { useAuth } from '@/components/common/auth-provider';
import { ChatRoom } from '../_types/chat.types';
import { useRouter } from 'next/navigation';

interface RoomSelectionContextType {
  activeUserId: string | null;
  setActiveUserId: (userId: string | null) => void;
  activeRoom: ChatRoom | null;
  setActiveRoom: (room: ChatRoom | null) => void;
  navigateToRoom: (
    roomId: string,
    room?: ChatRoom,
    socketEmit?: (event: string, data?: unknown) => void
  ) => void;
  clearActiveRoom: () => void;
}

const RoomSelectionContext = createContext<
  RoomSelectionContextType | undefined
>(undefined);

interface RoomSelectionProviderProps {
  children: ReactNode;
  initialUserId?: string;
}

export function RoomSelectionProvider({
  children,
  initialUserId,
}: RoomSelectionProviderProps) {
  const [activeUserId, setActiveUserId] = useState<string | null>(
    initialUserId || null
  );
  const [activeRoom, setActiveRoom] = useState<ChatRoom | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  // Sync activeUserId with authenticated user
  React.useEffect(() => {
    if (user?.id && user.id !== activeUserId) {
      setActiveUserId(user.id);
    }
  }, [user?.id, activeUserId]);

  const navigateToRoom = (
    roomId: string,
    room?: ChatRoom,
    socketEmit?: (event: string, data?: unknown) => void
  ) => {
    router.push(`/messages?roomId=${roomId}`);
    if (room) {
      setActiveRoom(room);
    }
    // Emit get-rooms-list event to update rooms list via socket
    if (socketEmit) {
      socketEmit('get-rooms-list');
    }
  };

  const clearActiveRoom = useCallback(() => {
    setActiveRoom(null);
  }, []);

  const handleSetActiveRoom = useCallback((room: ChatRoom | null) => {
    setActiveRoom(room);
  }, []);

  const value = {
    activeUserId,
    setActiveUserId,
    activeRoom,
    setActiveRoom: handleSetActiveRoom,
    navigateToRoom,
    clearActiveRoom,
  };

  return (
    <RoomSelectionContext.Provider value={value}>
      {children}
    </RoomSelectionContext.Provider>
  );
}

export function useRoomSelection(): RoomSelectionContextType {
  const context = useContext(RoomSelectionContext);
  if (context === undefined) {
    throw new Error(
      'useRoomSelection must be used within a RoomSelectionProvider'
    );
  }
  return context;
}
