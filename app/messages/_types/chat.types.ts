import { User } from '@/lib/types/user';

export interface ChatRoom {
  id: string;
  name: string;
  participants: User[];
  lastMessage?: Message;
  unreadCount: number;
  updatedAt: string;
  createdAt: string;
  type: 'DIRECT_MESSAGE' | 'GROUP_CHAT' | 'PROJECT_CHAT';
}

// Backend DTO types to match what the backend emits
export interface CreateChattingRoomResponseDto {
  id: string;
  name: string;
  description: string;
  projectId: string;
  createdBy: string;
  participants: ConversationParticipant[];
}

export interface CreateChattingResponseDto {
  room: CreateChattingRoomResponseDto;
  isNewRoom: boolean;
}

export interface Message {
  id: string;
  roomId: string;
  senderId: string;
  content: string;
  type: 'TEXT' | 'IMAGE' | 'FILE' | 'SYSTEM';
  timestamp: string;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ';
  replyTo?: string;
  reactions?: MessageReaction[];
  editedAt?: string;
}

export interface MessageReaction {
  emoji: string;
  userId: string;
  timestamp: string;
}

export interface TypingUser {
  userId: string;
  userName: string;
  roomId: string;
  timestamp: string;
}

export interface SocketEvents {
  // Client to Server
  'join-user-rooms': { userId: string };
  'join-room': { roomId: string; userId: string };
  'leave-room': { roomId: string; userId: string };
  'send-message': Omit<Message, 'id' | 'status'>;
  'get-room-messages': { roomId: string; page?: number; limit?: number };
  'mark-messages-read': { roomId: string; userId: string };
  typing: { roomId: string; userId: string };
  'stop-typing': { roomId: string; userId: string };
  'create-room': {
    participants: string[];
    type: 'DIRECT_MESSAGE' | 'GROUP_CHAT' | 'PROJECT_CHAT';
    name?: string;
    description?: string;
    projectId?: string;
  };
  'update-room': { roomId: string; updates: Partial<ChatRoom> };
  'delete-message': { messageId: string; roomId: string };
  'edit-message': { messageId: string; content: string };

  // Server to Client
  'rooms-list': ChatRoom[];
  'room-messages': Message[];
  'new-message': Message;
  'message-status-update': { messageId: string; status: Message['status'] };
  'message-deleted': { messageId: string; roomId: string };
  'message-edited': { messageId: string; content: string; editedAt: string };
  'user-typing': TypingUser;
  'user-stopped-typing': { userId: string; roomId: string };
  'user-joined-room': { userId: string; roomId: string; user: User };
  'user-left-room': { userId: string; roomId: string };
  'room-created': CreateChattingResponseDto;
  'room-updated': CreateChattingResponseDto;
  'connection-status': { isConnected: boolean };
  error: { message: string; code?: string };
}

export interface ChatState {
  rooms: ChatRoom[];
  activeRoomId: string | null;
  messages: Record<string, Message[]>;
  typingUsers: TypingUser[];
  isLoadingMessages: boolean;
  connectionStatus: 'CONNECTED' | 'CONNECTING' | 'DISCONNECTED';
  error: string | null;
}

export interface MessageInputState {
  content: string;
  replyTo?: Message;
  isEditing?: Message;
  attachments: File[];
}

// API Response types
export interface PaginatedMessages {
  messages: Message[];
  hasMore: boolean;
  page: number;
  total: number;
}

export interface ConversationParticipant {
  userId: string;
  firstName: string;
  lastName: string;
  role: string;
  country: string;
  pictureUrl?: string;
  avatar?: string;
  isOnline?: boolean;
  joinedAt: string;
  leftAt?: string;
  isActive?: boolean;
  isMuted?: boolean;
  isPinned?: boolean;
  unreadCount?: number;
}

export interface CreateRoomRequest {
  participants: ConversationParticipant[];
  type: 'DIRECT_MESSAGE' | 'GROUP_CHAT' | 'PROJECT_CHAT';
  name: string;
  description: string;
  projectId?: string;
}

export interface UpdateRoomRequest {
  name?: string;
  description?: string;
  participants?: ConversationParticipant[];
}

// Utility types
export type MessageWithSender = Message & {
  sender: User;
};

export type RoomWithLastActivity = ChatRoom & {
  lastActivity: string;
  isActive: boolean;
};

// Socket connection states
export type ConnectionState =
  | 'IDLE'
  | 'CONNECTING'
  | 'CONNECTED'
  | 'RECONNECTING'
  | 'FAILED';

// Chat notification types
export interface ChatNotification {
  id: string;
  type: 'MESSAGE' | 'MENTION' | 'ROOM_INVITE';
  roomId: string;
  senderId: string;
  content: string;
  timestamp: string;
  isRead: boolean;
}
