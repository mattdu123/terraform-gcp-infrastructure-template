import { ChatRoom, Message, CreateRoomRequest } from '../_types/chat.types';
import { User } from '@/lib/types/user';
import {
  chatService,
  CreateOrFindRoomRequest,
} from '@/lib/services/chat-service';

/**
 * Format timestamp for message display
 */
export function formatMessageTime(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 24) {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } else if (diffInHours < 48) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
    });
  }
}

/**
 * Format room last activity time
 */
export function formatRoomTime(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInMinutes = (now.getTime() - date.getTime()) / (1000 * 60);

  if (diffInMinutes < 1) {
    return 'now';
  } else if (diffInMinutes < 60) {
    return `${Math.floor(diffInMinutes)}m`;
  } else if (diffInMinutes < 1440) {
    // 24 hours
    return `${Math.floor(diffInMinutes / 60)}h`;
  } else {
    return `${Math.floor(diffInMinutes / 1440)}d`;
  }
}

/**
 * Sort rooms by last activity
 */
export function sortRoomsByActivity(rooms: ChatRoom[]): ChatRoom[] {
  return [...rooms].sort((a, b) => {
    const aTime = a.lastMessage?.timestamp || a.updatedAt;
    const bTime = b.lastMessage?.timestamp || b.updatedAt;
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });
}

/**
 * Get display name for a room
 */
export function getRoomDisplayName(
  room: ChatRoom,
  currentUserId: string
): string {
  if (room.type === 'PROJECT_CHAT') {
    return room.name || 'Project Chat';
  }

  // Safety check: ensure participants exists and is an array
  if (!room.participants || !Array.isArray(room.participants)) {
    console.warn('Room participants is missing or invalid:', room);
    return room.name || 'Unknown Room';
  }

  // For direct messages, show the other participant's name
  const otherParticipant = room.participants.find(
    (p) => p.id !== currentUserId
  );
  return otherParticipant?.firstName || 'Unknown User';
}

/**
 * Get other participants in a room (excluding current user)
 */
export function getOtherParticipants(
  room: ChatRoom,
  currentUserId: string
): User[] {
  return room.participants.filter((p) => p.id !== currentUserId);
}

/**
 * Check if any other participants are online
 */
export function hasOnlineParticipants(
  room: ChatRoom,
  currentUserId: string
): boolean {
  return room.participants.some((p) => p.id !== currentUserId && p.isOnline);
}

/**
 * Get online status text for room
 */
export function getRoomOnlineStatus(
  room: ChatRoom,
  currentUserId: string
): string {
  if (room.type === 'GROUP_CHAT') {
    const onlineCount = room.participants.filter(
      (p) => p.id !== currentUserId && p.isOnline
    ).length;
    if (onlineCount === 0) return 'All offline';
    return `${onlineCount} online`;
  }

  const otherParticipant = room.participants.find(
    (p) => p.id !== currentUserId
  );
  if (!otherParticipant) return 'Unknown';

  return otherParticipant.isOnline
    ? 'Online'
    : otherParticipant.updatedAt
      ? `Last seen ${formatRoomTime(otherParticipant.updatedAt)}`
      : 'Offline';
}

/**
 * Truncate message content for room preview
 */
export function truncateMessage(
  content: string,
  maxLength: number = 40
): string {
  if (content.length <= maxLength) return content;
  return content.substring(0, maxLength) + '...';
}

/**
 * Group messages by date for display
 */
export function groupMessagesByDate(
  messages: Message[]
): Record<string, Message[]> {
  const grouped: Record<string, Message[]> = {};

  messages.forEach((message) => {
    const date = new Date(message.timestamp).toDateString();
    if (!grouped[date]) {
      grouped[date] = [];
    }
    grouped[date].push(message);
  });

  return grouped;
}

/**
 * Check if message is from today
 */
export function isToday(timestamp: string): boolean {
  const messageDate = new Date(timestamp).toDateString();
  const today = new Date().toDateString();
  return messageDate === today;
}

/**
 * Check if message is from yesterday
 */
export function isYesterday(timestamp: string): boolean {
  const messageDate = new Date(timestamp);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return messageDate.toDateString() === yesterday.toDateString();
}

/**
 * Format date separator for message groups
 */
export function formatDateSeparator(timestamp: string): string {
  if (isToday(timestamp)) return 'Today';
  if (isYesterday(timestamp)) return 'Yesterday';

  return new Date(timestamp).toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Check if messages should be grouped together (same sender, within time threshold)
 */
export function shouldGroupMessages(
  current: Message,
  previous: Message | null,
  timeThresholdMinutes: number = 5
): boolean {
  if (!previous) return false;
  if (current.senderId !== previous.senderId) return false;

  const timeDiff =
    new Date(current.timestamp).getTime() -
    new Date(previous.timestamp).getTime();
  const timeDiffMinutes = timeDiff / (1000 * 60);

  return timeDiffMinutes <= timeThresholdMinutes;
}

/**
 * Extract mentions from message content
 */
export function extractMentions(content: string): string[] {
  const mentionRegex = /@(\w+)/g;
  const mentions: string[] = [];
  let match;

  while ((match = mentionRegex.exec(content)) !== null) {
    mentions.push(match[1]);
  }

  return mentions;
}

/**
 * Highlight mentions in message content
 */
export function highlightMentions(
  content: string,
  currentUserId: string
): string {
  return content.replace(/@(\w+)/g, (match, username) => {
    const isCurrentUser = username === currentUserId;
    const className = isCurrentUser ? 'mention mention-current' : 'mention';
    return `<span class="${className}">${match}</span>`;
  });
}

/**
 * Generate initials from user name for avatar fallback
 */
export function generateInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');
}

/**
 * Check if user has unread messages in any room
 */
export function hasUnreadMessages(rooms: ChatRoom[]): boolean {
  return rooms.some((room) => room.unreadCount > 0);
}

/**
 * Get total unread count across all rooms
 */
export function getTotalUnreadCount(rooms: ChatRoom[]): number {
  return rooms.reduce((total, room) => total + room.unreadCount, 0);
}

/**
 * Search messages by content
 */
export function searchMessages(messages: Message[], query: string): Message[] {
  if (!query.trim()) return messages;

  const lowercaseQuery = query.toLowerCase();
  return messages.filter((message) =>
    message.content.toLowerCase().includes(lowercaseQuery)
  );
}

/**
 * Filter rooms by search query
 */
export function searchRooms(
  rooms: ChatRoom[],
  query: string,
  currentUserId: string
): ChatRoom[] {
  if (!query.trim()) return rooms;

  const lowercaseQuery = query.toLowerCase();
  return rooms.filter((room) => {
    const roomName = getRoomDisplayName(room, currentUserId).toLowerCase();
    const participantNames = room.participants
      .map((p) => p.firstName.toLowerCase())
      .join(' ');

    return (
      roomName.includes(lowercaseQuery) ||
      participantNames.includes(lowercaseQuery)
    );
  });
}

/**
 * Validate message content
 */
export function validateMessage(content: string): {
  isValid: boolean;
  error?: string;
} {
  if (!content.trim()) {
    return { isValid: false, error: 'Message cannot be empty' };
  }

  if (content.length > 4000) {
    return {
      isValid: false,
      error: 'Message is too long (max 4000 characters)',
    };
  }

  return { isValid: true };
}

/**
 * Sanitize message content for display
 */
export function sanitizeMessage(content: string): string {
  // Basic HTML sanitization - in production, use a proper library like DOMPurify
  return content
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Check if file type is supported for preview
 */
export function isPreviewableFile(fileType: string): boolean {
  const previewableTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'text/plain',
    'application/pdf',
  ];

  return previewableTypes.includes(fileType);
}

/**
 * Create or find a direct message room between current user and another user
 */
export async function createOrFindDirectMessageRoom(
  participantId: string,
  onRoomReady?: (roomId: string) => void,
  onError?: (error: string) => void
): Promise<string | null> {
  try {
    // First check if a direct message room already exists
    const existingRoom = await chatService.findDirectMessageRoom(participantId);

    if (existingRoom) {
      if (onRoomReady) {
        onRoomReady(existingRoom.id);
      }
      return existingRoom.id;
    }

    // If no room exists, create a new one
    const request: CreateOrFindRoomRequest = {
      participants: [
        {
          userId: participantId,
          role: 'REQUESTER',
          joinedAt: new Date().toISOString(),
        },
      ],
      type: 'DIRECT_MESSAGE',
    };

    const response = await chatService.createOrFindRoom(request);

    if (onRoomReady) {
      onRoomReady(response.room.id);
    }

    return response.room.id;
  } catch (error) {
    console.error('Failed to create or find direct message room:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to create chat room';

    if (onError) {
      onError(errorMessage);
    }

    return null;
  }
}

/**
 * Create a project-related chat room
 */
export async function createProjectChatRoom(
  participantIds: string[],
  projectId: string,
  projectName?: string,
  onRoomReady?: (roomId: string) => void,
  onError?: (error: string) => void
): Promise<string | null> {
  try {
    const request: CreateRoomRequest = {
      participants: participantIds.map((id) => ({
        userId: id,
        role: 'WORKER',
        joinedAt: new Date().toISOString(),
      })),
      type: 'PROJECT_CHAT',
      name: projectName ? `${projectName} Discussion` : 'Project Discussion',
      description: `Chat room for project discussions`,
      projectId: projectId,
    };

    const room = await chatService.createOrFindRoom(request);
    return room.room.id;
  } catch (error) {
    console.error('Failed to create project chat room:', error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : 'Failed to create project chat room';

    if (onError) {
      onError(errorMessage);
    }

    return null;
  }
}

/**
 * Navigate to chat room and handle room selection
 */
export function navigateToRoom(
  roomId: string,
  router?: { push: (path: string) => void },
  socketEmit?: (event: string, data?: unknown) => void
): void {
  // Navigate to messages page if router is provided
  if (router) {
    if (socketEmit) {
      console.log('Utility: Emitting get-rooms-list event for roomId:', roomId);
      // Don't send any data - backend doesn't expect it
      socketEmit('get-rooms-list');
    } else {
      console.warn(
        'Utility: Socket emit function not provided to navigateToRoom'
      );
    }
    router.push(`/messages?roomId=${roomId}`);
  }
}

/**
 * Navigate to chat room using the improved context
 */
export function navigateToRoomWithContext(
  roomId: string,
  navigateToRoom: (roomId: string, room?: ChatRoom) => void,
  router?: { push: (path: string) => void },
  room?: ChatRoom
): void {
  // Use the context's navigation method
  navigateToRoom(roomId, room);

  // Navigate to messages page if router is provided
  if (router) {
    router.push('/messages');
  }
}

/**
 * Get or create a chat room for messaging a freelancer about a proposal
 */
export async function initiateChatWithFreelancer(
  freelancerId: string,
  freelancerName: string,
  projectContext?: {
    projectId: string;
    projectName: string;
  },
  callbacks?: {
    onRoomReady?: (roomId: string) => void;
    onError?: (error: string) => void;
    onNavigate?: (roomId: string) => void;
  }
): Promise<string | null> {
  try {
    let roomId: string | null = null;

    if (projectContext) {
      // For project-related chats, create a project chat room
      roomId = await createProjectChatRoom(
        [freelancerId],
        projectContext.projectId,
        projectContext.projectName,
        callbacks?.onRoomReady,
        callbacks?.onError
      );
    } else {
      // For general inquiries, create a direct message
      roomId = await createOrFindDirectMessageRoom(
        freelancerId,
        callbacks?.onRoomReady,
        callbacks?.onError
      );
    }

    if (roomId && callbacks?.onNavigate) {
      callbacks.onNavigate(roomId);
    }

    return roomId;
  } catch (error) {
    console.error('Failed to initiate chat with freelancer:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to start conversation';

    if (callbacks?.onError) {
      callbacks.onError(errorMessage);
    }

    return null;
  }
}

/**
 * Check if current user can message another user
 */
export function canMessageUser(
  currentUserId: string,
  targetUserId: string
): { canMessage: boolean; reason?: string } {
  if (!currentUserId) {
    return {
      canMessage: false,
      reason: 'You must be logged in to send messages',
    };
  }

  if (!targetUserId) {
    return { canMessage: false, reason: 'Invalid user' };
  }

  if (currentUserId === targetUserId) {
    return { canMessage: false, reason: 'You cannot message yourself' };
  }

  return { canMessage: true };
}
