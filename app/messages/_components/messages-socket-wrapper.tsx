'use client';

import { useEffect, useState } from 'react';
import { ChatSocketProvider } from '@/components/common/chat-socket-provider';

interface MessagesSocketWrapperProps {
  children: React.ReactNode;
}

export function MessagesSocketWrapper({
  children,
}: MessagesSocketWrapperProps) {
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Get auth token from localStorage on client side
    const authToken = localStorage.getItem('auth_token');
    setToken(authToken);
    setIsReady(true);
  }, []);

  if (!isReady) {
    // Show loading state while getting token
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Connecting...</div>
      </div>
    );
  }

  return (
    <ChatSocketProvider
      serverUrl={process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000'}
      autoConnect={true}
      token={token || undefined}
    >
      {children}
    </ChatSocketProvider>
  );
}
