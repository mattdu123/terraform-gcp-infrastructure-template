import { apiClient } from '../api/client';
import {
  ChatRoom,
  ConversationParticipant,
  CreateRoomRequest,
  Message,
  PaginatedMessages,
} from '@/app/messages/_types/chat.types';

export interface CreateOrFindRoomRequest {
  participants: ConversationParticipant[];
  type?: 'DIRECT_MESSAGE' | 'GROUP_CHAT' | 'PROJECT_CHAT';
  name?: string;
  description?: string;
  projectId?: string;
}

export interface CreateOrFindRoomResponse {
  room: ChatRoom;
  isNewRoom: boolean;
}

export const chatService = {
  /**
   * Create a new room or find existing direct message room between two users
   */
  createOrFindRoom: async (
    request: CreateOrFindRoomRequest
  ): Promise<CreateOrFindRoomResponse> => {
    try {
      const response = await apiClient.post<CreateOrFindRoomResponse>(
        '/chat/rooms/create-or-find',
        {
          participants: request.participants,
          type: request.type || 'DIRECT_MESSAGE',
          projectId: request.projectId,
          name: request.name || '',
          description: request.description || '',
        }
      );
      return {
        room: response.data.room,
        isNewRoom: response.data.isNewRoom,
      };
    } catch (error) {
      console.error('Failed to create or find room:', error);
      throw new Error('Failed to create or find chat room');
    }
  },

  /**
   * Create a new room
   */
  createRoom: async (request: CreateRoomRequest): Promise<ChatRoom> => {
    try {
      const response = await apiClient.post<ChatRoom>(
        '/chat/rooms/create',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Failed to create room:', error);
      throw new Error('Failed to create chat room');
    }
  },

  /**
   * Get all rooms for current user
   */
  getRooms: async (): Promise<ChatRoom[]> => {
    try {
      const response = await apiClient.get<ChatRoom[]>('/chat/rooms');
      return response.data;
    } catch (error) {
      console.error('Failed to get rooms:', error);
      return [];
    }
  },

  /**
   * Get messages for a specific room
   */
  getRoomMessages: async (
    roomId: string,
    page: number = 1,
    limit: number = 50
  ): Promise<PaginatedMessages> => {
    try {
      const response = await apiClient.get<PaginatedMessages>(
        `/chat/rooms/${roomId}/messages`,
        {
          params: { page, limit },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Failed to get room messages:', error);
      throw new Error('Failed to load messages');
    }
  },

  /**
   * Send a message to a room
   */
  sendMessage: async (
    roomId: string,
    content: string,
    type: 'TEXT' | 'IMAGE' | 'FILE' = 'TEXT'
  ): Promise<Message> => {
    try {
      const response = await apiClient.post<Message>(
        `/chat/rooms/${roomId}/messages`,
        {
          content,
          type,
        }
      );
      return response.data;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw new Error('Failed to send message');
    }
  },

  /**
   * Mark messages as read in a room
   */
  markMessagesAsRead: async (roomId: string): Promise<void> => {
    try {
      await apiClient.post(`/chat/rooms/${roomId}/mark-read`);
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
      // Don't throw error for this operation
    }
  },

  /**
   * Find existing direct message room between two users
   */
  findDirectMessageRoom: async (
    participantId: string
  ): Promise<ChatRoom | null> => {
    try {
      const response = await apiClient.get<ChatRoom | null>(
        `/chat/rooms/direct-message/${participantId}`
      );
      return response.data;
    } catch (error) {
      console.error('Failed to find direct message room:', error);
      return null;
    }
  },

  findProjectChatRoom: async (
    projectId: string,
    participantId: string
  ): Promise<ChatRoom | null> => {
    try {
      const response = await apiClient.get<ChatRoom | null>(
        `/chat/rooms/project-chat/${projectId}/${participantId}`
      );
      return response.data;
    } catch (error) {
      console.error('Failed to find project chat room:', error);
      return null;
    }
  },
};
