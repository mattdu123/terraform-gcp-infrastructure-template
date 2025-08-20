'use client';

import React, { useState, useEffect } from 'react';
import { Search, MoreHorizontal, Plus, Filter } from 'lucide-react';
import {
  useChatSocket,
  useSocketEvent,
  useSocketEmit,
} from '@/components/common/chat-socket-provider';
import { ChatRoom, Message } from '../_types/chat.types';
import {
  formatRoomTime,
  sortRoomsByActivity,
  getRoomDisplayName,
  truncateMessage,
  generateInitials,
} from '../_utils/chat.utils';
import { Heading } from '@/components/ui/shadcn/heading';
import { Button } from '@/components/ui/shadcn/button';
import { Input } from '@/components/ui/shadcn/input';
import { useRouter } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';
import { useRoomSelection } from '../_context/room-selection-context';

export function MessagesSidebar({
  roomId,
  userId,
}: {
  roomId: string;
  userId: string;
}) {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'archived'>('all');
  const router = useRouter();
  const { setActiveRoom } = useRoomSelection();

  const { isConnected } = useChatSocket();
  const { emit } = useSocketEmit();

  // Function to refresh rooms list
  const refreshRoomsList = () => {
    if (isConnected && userId) {
      console.log('MessagesSidebar: Refreshing rooms list for user:', userId);
      emit('get-rooms-list', { roomId: '' }); // Empty roomId to get all rooms
    }
  };

  // Join user rooms and get initial rooms list on mount
  useEffect(() => {
    if (isConnected && userId) {
      console.log('MessagesSidebar: Initializing rooms for user:', userId);
      emit('join-user-rooms', { userId });
      refreshRoomsList();
    }
  }, [isConnected, userId]);

  // Socket event listeners
  useSocketEvent<ChatRoom[]>('rooms-list', (roomsList) => {
    console.log('MessagesSidebar: Received rooms-list event:', roomsList);
    console.log('MessagesSidebar: Current user ID:', userId);
    console.log('MessagesSidebar: Number of rooms received:', roomsList.length);
    const sortedRooms = sortRoomsByActivity(roomsList);
    setRooms(sortedRooms);

    // Set active room if we have a roomId and the room exists in the list
    if (roomId) {
      const activeRoom = sortedRooms.find((room) => room.id === roomId);
      if (activeRoom) {
        setActiveRoom(activeRoom);
      }
    }
  });

  // Listen for new messages to update room list
  useSocketEvent<Message>('new-message', (message) => {
    console.log('MessagesSidebar: New message received:', message);
    // Refresh rooms list to update last message and unread count
    refreshRoomsList();
  });

  // Listen for room creation events
  useSocketEvent<ChatRoom>('room-created', (newRoom) => {
    // Check if current user is a participant in the new room
    const isParticipant = newRoom.participants.some((p) => p.id === userId);
    console.log('MessagesSidebar: Is current user participant?', isParticipant);

    if (isParticipant) {
      // Add the new room to the list
      setRooms((prevRooms) => {
        const updatedRooms = [...prevRooms, newRoom];
        return sortRoomsByActivity(updatedRooms);
      });
      // Also refresh the rooms list to ensure we have the latest data
      refreshRoomsList();
    } else {
      console.log(
        'MessagesSidebar: Current user is not a participant, ignoring room'
      );
    }
  });

  // Listen for room updates
  useSocketEvent<ChatRoom>('room-updated', (updatedRoom) => {
    console.log('MessagesSidebar: Room updated:', updatedRoom);
    // Update the room in the list
    setRooms((prevRooms) => {
      const updatedRooms = prevRooms.map((room) =>
        room.id === updatedRoom.id ? updatedRoom : room
      );
      return sortRoomsByActivity(updatedRooms);
    });
  });

  // Filter rooms based on search and filter criteria
  const filteredRooms = rooms.filter((room) => {
    // Search filter
    if (searchQuery) {
      const roomName = getRoomDisplayName(room, userId || '').toLowerCase();
      const lastMessage = room.lastMessage?.content.toLowerCase() || '';
      if (
        !roomName.includes(searchQuery.toLowerCase()) &&
        !lastMessage.includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
    }

    // Status filter
    if (filter === 'unread' && room.unreadCount === 0) return false;
    if (filter === 'archived') return false; // Implement archived logic

    return true;
  });

  const handleRoomClick = (roomId: string) => {
    const selectedRoom = rooms.find((room) => room.id === roomId);
    if (selectedRoom) {
      // navigateToRoom(roomId, selectedRoom, emit);
      router.push(`/messages?roomId=${roomId}`);
    } else {
      router.push(`/messages?roomId=${roomId}`);
    }
  };

  const handleCreateTestRoom = () => {
    if (isConnected && userId) {
      console.log('MessagesSidebar: Creating test room');
      emit('create-room', {
        participants: [userId], // Create a room with just the current user for testing
        type: 'DIRECT_MESSAGE',
        name: 'Test Room',
        description: 'A test room for debugging',
      });
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <Heading level={2}>Messages</Heading>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            title="New conversation"
            onClick={handleCreateTestRoom}
          >
            <Plus size={18} />
          </Button>
          <Button variant="ghost" title="More options">
            <MoreHorizontal size={18} />
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={16}
          />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <Tabs
        value={filter}
        onValueChange={(value) => setFilter(value as 'all' | 'unread')}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="all" className="flex items-center gap-2">
            All
          </TabsTrigger>
          <TabsTrigger value="unread" className="flex items-center gap-2">
            Unread
            {rooms.filter((r) => r.unreadCount > 0).length > 0 && (
              <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5">
                {rooms.filter((r) => r.unreadCount > 0).length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Connection Status */}
      {!isConnected && (
        <div className="px-4 py-2 bg-red-50 border-b border-red-200">
          <p className="text-red-600 text-sm">Disconnected - Reconnecting...</p>
        </div>
      )}

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-gray-50 hover:scrollbar-thumb-gray-300">
        {filteredRooms.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <div className="mb-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="text-gray-400" size={24} />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No conversations found
              </h3>
              <p className="text-sm">
                {searchQuery
                  ? 'Try adjusting your search terms'
                  : 'Start a new conversation to get chatting'}
              </p>
            </div>
          </div>
        ) : (
          filteredRooms.map((room) => {
            const displayName = getRoomDisplayName(room, userId || '');
            const otherParticipant = room.participants.find(
              (p) => p.id !== userId
            );
            const isActive = roomId === room.id;

            return (
              <div
                key={room.id}
                onClick={() => handleRoomClick(room.id)}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                  isActive ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    {otherParticipant?.avatar ? (
                      <img
                        src={otherParticipant.avatar}
                        alt={displayName}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        <span className="text-gray-600 font-medium text-sm">
                          {generateInitials(displayName)}
                        </span>
                      </div>
                    )}
                    {/* Online indicator */}
                    {otherParticipant?.isOnline && (
                      <div className="w-3 h-3 bg-green-500 rounded-full border-2 border-white absolute -mt-2 ml-9"></div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {displayName}
                      </h3>
                      <div className="flex items-center gap-2">
                        {room.lastMessage && (
                          <span className="text-xs text-gray-500">
                            {formatRoomTime(room.lastMessage.timestamp)}
                          </span>
                        )}
                        {room.unreadCount > 0 && (
                          <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                            {room.unreadCount > 99 ? '99+' : room.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Last message */}
                    {room.lastMessage && (
                      <div className="flex items-center gap-1">
                        {room.lastMessage.senderId === userId && (
                          <span className="text-xs text-gray-500">You:</span>
                        )}
                        <p className="text-sm text-gray-600 truncate">
                          {truncateMessage(room.lastMessage.content, 35)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{filteredRooms.length} conversations</span>
          <Button variant="ghost" size="sm">
            <Filter size={12} />
            Filter
          </Button>
        </div>
      </div>
    </div>
  );
}
