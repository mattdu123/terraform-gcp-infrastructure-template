'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Video,
  Phone,
  MoreHorizontal,
  Paperclip,
  Send,
  Smile,
} from 'lucide-react';
import {
  useChatSocket,
  useSocketEvent,
  useSocketEmit,
} from '@/components/common/chat-socket-provider';
import { ChatRoom, Message, TypingUser } from '../_types/chat.types';
import {
  formatMessageTime,
  getRoomOnlineStatus,
  validateMessage,
  sanitizeMessage,
  shouldGroupMessages,
  getRoomChatHeader,
} from '../_utils/chat.utils';
import { Button } from '@/components/ui/shadcn/button';
import { Textarea } from '@/components/ui/shadcn/textarea';
import { useRouter } from 'next/navigation';
import { useRoomSelection } from '../_context/room-selection-context';

export function MessageContainer({
  roomId,
  userId,
}: {
  roomId: string;
  userId: string;
}) {
  const { activeRoom, setActiveRoom } = useRoomSelection();
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [availableRooms, setAvailableRooms] = useState<ChatRoom[]>([]);
  const router = useRouter();

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  // Socket hooks
  const { isConnected, socket } = useChatSocket();
  const { emit } = useSocketEmit();

  // Debug socket connection
  useEffect(() => {
    console.log('MessageContainer: Socket connection status:', {
      isConnected,
      socketExists: !!socket,
      socketConnected: socket?.connected,
      roomId,
      userId,
    });
  }, [isConnected, socket, roomId, userId]);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Initialize room when activeRoomId changes
  useEffect(() => {
    if (roomId && userId && isConnected) {
      emit('join-room', { roomId, userId });
      emit('get-room-messages', { roomId });

      // Mark messages as read
      emit('mark-messages-read', { roomId, userId });
    }
  }, [roomId, userId, isConnected]);

  // Socket event listeners
  useSocketEvent<ChatRoom[]>(
    'rooms-list',
    (roomsList) => {
      setAvailableRooms(roomsList);

      // If we don't have an activeRoom but we have a roomId, try to find it
      if (!activeRoom && roomId) {
        const room = roomsList.find((r) => r.id === roomId);
        if (room) {
          setActiveRoom(room);
        }
      }

      if (roomId) {
        const room = roomsList.find((r) => r.id === roomId);
        if (room) {
          setActiveRoom(room);
          router.push(`/messages?roomId=${roomId}`);
          console.log('MessageContainer: activeRoom:', activeRoom);
        }
      }
    },
    [roomId, router, activeRoom, setActiveRoom]
  );

  useSocketEvent<Message[]>(
    'room-messages',
    (roomMessages) => {
      console.log('room-messages event received:', roomMessages);

      // Handle empty array case - if we get an empty array, it's still valid for the current room
      if (roomMessages.length === 0) {
        console.log('Setting empty messages array for room:', roomId);
        setMessages([]);
        setIsLoadingMessages(false);
        return;
      }

      // If we have messages, check if they belong to the current room
      if (roomMessages.length > 0 && roomMessages[0].roomId === roomId) {
        console.log(
          'Set messages for room:',
          roomMessages[0].roomId,
          'Messages count:',
          roomMessages.length
        );
        setMessages(roomMessages);
        setIsLoadingMessages(false);
        scrollToBottom();
      } else if (roomMessages.length > 0) {
        console.log(
          'Received messages for different room:',
          roomMessages[0].roomId,
          'Expected:',
          roomId
        );
      }
    },
    [roomId, scrollToBottom]
  );

  useSocketEvent<Message>(
    'new-message',
    (message) => {
      console.log('new-message event received:', message);
      if (message.roomId === roomId) {
        console.log('Adding message to current room:', message);
        setMessages((prev) => [...prev, message]);
        scrollToBottom();
      } else {
        console.log(
          'Message for different room:',
          message.roomId,
          'Current room:',
          roomId
        );
      }
    },
    [roomId, scrollToBottom]
  );

  useSocketEvent<{ messageId: string; status: Message['status'] }>(
    'message-status-update',
    ({ messageId, status }) => {
      setMessages((prev) =>
        prev.map((msg) => (msg.id === messageId ? { ...msg, status } : msg))
      );
    }
  );

  useSocketEvent<TypingUser>(
    'user-typing',
    (typingUser) => {
      if (typingUser.userId !== userId && typingUser.roomId === roomId) {
        setTypingUsers((prev) => {
          const filtered = prev.filter((u) => u.userId !== typingUser.userId);
          return [...filtered, typingUser];
        });

        // Clear typing after 3 seconds
        setTimeout(() => {
          setTypingUsers((prev) =>
            prev.filter((u) => u.userId !== typingUser.userId)
          );
        }, 3000);
      }
    },
    [roomId, userId]
  );

  useSocketEvent<{ userId: string; roomId: string }>(
    'user-stopped-typing',
    ({ userId: stoppedUserId, roomId: stoppedRoomId }) => {
      if (stoppedRoomId === roomId) {
        setTypingUsers((prev) =>
          prev.filter((u) => u.userId !== stoppedUserId)
        );
      }
    },
    [roomId]
  );

  // Handle message sending
  const handleSendMessage = useCallback(() => {
    if (!roomId || !userId) {
      console.log('handleSendMessage: Missing roomId or userId', {
        roomId,
        userId,
      });
      return;
    }

    const validation = validateMessage(newMessage);
    if (!validation.isValid) {
      console.warn(
        'handleSendMessage: Message validation failed',
        validation.error
      );
      return;
    }

    const messageData = {
      roomId: roomId,
      senderId: userId,
      content: sanitizeMessage(newMessage.trim()),
      type: 'TEXT' as const,
      timestamp: new Date().toISOString(),
    };

    console.log('handleSendMessage: Sending message', messageData);
    emit('send-message', messageData);
    setNewMessage('');
    messageInputRef.current?.focus();
  }, [newMessage, roomId, userId, emit]);

  // Handle typing indicators
  const handleTyping = useCallback(() => {
    if (!roomId || !userId) return;

    emit('typing', { roomId: roomId, userId });

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 1 second of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      emit('stop-typing', { roomId: roomId, userId });
    }, 1000);
  }, [roomId, userId, emit]);

  // Handle key press
  const handleKeyPress = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    },
    [handleSendMessage]
  );

  // Group messages for better display
  const groupedMessages = messages.map((message, index) => ({
    ...message,
    isGrouped: shouldGroupMessages(message, messages[index - 1] || null),
  }));

  // Get the current room data - either from activeRoom or from availableRooms
  const currentRoom =
    activeRoom || availableRooms.find((room) => room.id === roomId);
  if (!roomId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-gray-400 text-2xl">💬</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No conversation selected
          </h3>
          <p className="text-gray-500">
            Choose a conversation from the sidebar to start messaging
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-gray-900">
              {currentRoom && userId
                ? getRoomChatHeader(currentRoom, userId)
                : 'Loading...'}
            </h1>
            <p className="text-sm text-gray-600">
              {currentRoom?.name ||
                (currentRoom && userId
                  ? getRoomOnlineStatus(currentRoom, userId)
                  : 'Loading...')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" title="Video call">
            <Video size={20} />
          </Button>
          <Button variant="ghost" title="Voice call">
            <Phone size={20} />
          </Button>
          <Button variant="ghost" title="More options">
            <MoreHorizontal size={20} />
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 hover:scrollbar-thumb-gray-400">
        {isLoadingMessages ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : groupedMessages.length === 0 ? (
          <div className="flex justify-center py-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-gray-400 text-xl">👋</span>
              </div>
              <p className="text-gray-500">Start the conversation</p>
            </div>
          </div>
        ) : (
          groupedMessages.map((message, index) => {
            const isOwn = message.senderId === userId;
            const showAvatar = !message.isGrouped && !isOwn;
            const showTimestamp =
              !message.isGrouped || index === groupedMessages.length - 1;

            return (
              <div
                key={message.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'} ${
                  message.isGrouped ? 'mt-1' : 'mt-4'
                }`}
              >
                <div
                  className={`flex gap-2 max-w-[70%] ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  {/* Avatar */}
                  {showAvatar ? (
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs text-gray-600 font-medium">
                        {currentRoom?.participants
                          .find((p) => p.id === message.senderId)
                          ?.firstName?.charAt(0) || '?'}
                      </span>
                    </div>
                  ) : (
                    <div className="w-8" />
                  )}

                  {/* Message Content */}
                  <div
                    className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`px-4 py-2 rounded-2xl ${
                        isOwn
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-900'
                      } ${
                        message.isGrouped
                          ? isOwn
                            ? 'rounded-tr-md'
                            : 'rounded-tl-md'
                          : ''
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap break-words">
                        {message.content}
                      </p>
                    </div>

                    {/* Timestamp and Status */}
                    {showTimestamp && (
                      <div
                        className={`flex items-center gap-1 mt-1 px-1 ${isOwn ? 'justify-end' : 'justify-start'}`}
                      >
                        <span className="text-xs text-gray-500">
                          {formatMessageTime(message.timestamp)}
                        </span>
                        {isOwn && (
                          <span className="text-xs text-gray-500">
                            {message.status === 'PENDING' && '⏳'}
                            {message.status === 'SENT' && '✓'}
                            {message.status === 'DELIVERED' && '✓✓'}
                            {message.status === 'READ' && (
                              <span className="text-blue-500">✓✓</span>
                            )}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Typing Indicators */}
        {typingUsers.length > 0 && (
          <div className="flex justify-start mt-4">
            <div className="flex gap-2">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs text-gray-600 font-medium">
                  {typingUsers[0]?.userName?.charAt(0) || '?'}
                </span>
              </div>
              <div className="bg-gray-100 text-gray-900 px-4 py-2 rounded-2xl rounded-tl-md">
                <div className="flex items-center gap-1">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: '0.1s' }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: '0.2s' }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex items-end gap-2">
          <Button
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg flex-shrink-0"
            title="Attach file"
          >
            <Paperclip size={20} />
          </Button>

          <div className="flex-1 relative">
            <Textarea
              ref={messageInputRef}
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                handleTyping();
              }}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
              className="w-full resize-none border border-gray-300 rounded-lg px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent max-h-32"
              rows={1}
              disabled={!isConnected}
              style={{
                minHeight: '44px',
                height: 'auto',
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 128) + 'px';
              }}
            />

            <Button
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
              title="Emoji"
            >
              <Smile size={16} />
            </Button>
          </div>

          <Button
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || !isConnected}
            className="bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
            title="Send message"
          >
            <Send size={16} />
          </Button>
        </div>

        {!isConnected && (
          <p className="text-red-500 text-sm mt-2">
            Disconnected. Reconnecting...
          </p>
        )}
      </div>
    </div>
  );
}
