'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export type MyChatSocket = Socket;

interface ChatSocketContextType {
  socket: MyChatSocket | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
  connect: () => void;
  disconnect: () => void;
}

const ChatSocketContext = createContext<ChatSocketContextType | undefined>(
  undefined
);

interface ChatSocketProviderProps {
  children: React.ReactNode;
  serverUrl?: string;
  autoConnect?: boolean;
  token?: string; // JWT token for authentication
}

export function ChatSocketProvider({
  children,
  serverUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000',
  autoConnect = true,
  token,
}: ChatSocketProviderProps) {
  const [socket, setSocket] = useState<MyChatSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connect = () => {
    if (socket?.connected) return;

    console.log('Socket: Attempting to connect to:', serverUrl);
    console.log('Socket: Token available:', !!token);
    console.log('Socket: Token value:', token ? 'present' : 'missing');

    // Don't connect if no token is available
    if (!token) {
      console.log('Socket: No token available, skipping connection');
      return;
    }

    setIsConnecting(true);
    setError(null);

    const newSocket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      auth: { token }, // Include JWT token if available
      extraHeaders: { Authorization: `Bearer ${token}` },
    });

    newSocket.on('connect', () => {
      console.log('Socket: Connected successfully with ID:', newSocket.id);
      setIsConnected(true);
      setIsConnecting(false);
      setError(null);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('Socket: Disconnected:', reason);
      setIsConnected(false);
      setIsConnecting(false);
    });

    newSocket.on('connect_error', (err) => {
      console.error('Socket: Connection error:', err);
      setError(err.message);
      setIsConnecting(false);
      setIsConnected(false);
    });

    // Handle authentication errors
    newSocket.on('exception', (data) => {
      console.error('Socket: Exception received:', data);
      if (data.message?.includes('Unauthorized')) {
        setError('Authentication failed');
        setIsConnected(false);
        setIsConnecting(false);
      }
    });

    setSocket(newSocket);
  };

  const disconnect = () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
      setIsConnected(false);
      setIsConnecting(false);
      setError(null);
    }
  };

  useEffect(() => {
    console.log(
      'Socket: useEffect triggered, token:',
      !!token,
      'autoConnect:',
      autoConnect
    );

    if (autoConnect && token) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [serverUrl, autoConnect, token]); // Added token as dependency

  const contextValue: ChatSocketContextType = {
    socket,
    isConnected,
    isConnecting,
    error,
    connect,
    disconnect,
  };

  return (
    <ChatSocketContext.Provider value={contextValue}>
      {children}
    </ChatSocketContext.Provider>
  );
}

export function useChatSocket(): ChatSocketContextType {
  const context = useContext(ChatSocketContext);
  if (context === undefined) {
    throw new Error('useChatSocket must be used within a ChatSocketProvider');
  }
  return context;
}

// Custom hook for listening to socket events
export function useSocketEvent<T = unknown>(
  eventName: string,
  handler: (data: T) => void,
  deps: React.DependencyList = []
) {
  const { socket } = useChatSocket();

  useEffect(() => {
    if (!socket) return;

    socket.on(eventName, handler);

    return () => {
      socket.off(eventName, handler);
    };
  }, [socket, eventName, ...deps]);
}

// Custom hook for emitting socket events
export function useSocketEmit<T = unknown>() {
  const { socket, isConnected } = useChatSocket();

  const emit = (eventName: string, data?: T) => {
    console.log(
      `Attempting to emit ${eventName} with socket connected:`,
      isConnected
    );

    if (socket?.connected) {
      console.log(`Emitting ${eventName} with data:`, data);
      socket.emit(eventName, data);
    } else {
      console.warn(
        `Socket not connected. Cannot emit event: ${eventName}. Socket state:`,
        {
          socketExists: !!socket,
          isConnected: isConnected,
          socketConnected: socket?.connected,
        }
      );
    }
  };

  return { emit };
}
