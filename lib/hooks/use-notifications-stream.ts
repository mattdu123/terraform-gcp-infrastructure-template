import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Notification } from '@/lib/types/notification.types';

// Define the Prisma-like types to match what the backend is sending
type BackendNotificationType =
  | 'PROPOSAL_ACCEPTED'
  | 'PROPOSAL_REJECTED'
  | 'PROPOSAL_VIEWED'
  | 'PROJECT_UPDATED'
  | 'PAYMENT_RECEIVED'
  | 'VERIFICATION_STATUS_CHANGED'
  | 'PROJECT_INVITED'
  | 'NEW_PROPOSAL'
  | 'PROPOSAL_WITHDRAWN'
  | 'WORKER_MESSAGE'
  | 'PROJECT_COMPLETED'
  | 'INVITATION_ACCEPTED'
  | 'INVITATION_DECLINED'
  | 'MARKETPLACE_NEWS'
  | 'SYSTEM_UPDATE'
  | 'PAYMENT_ISSUE'
  | 'ACCOUNT_ALERT';

interface BackendNotification {
  id: string;
  title: string;
  message: string;
  type: BackendNotificationType | 'info' | 'warning' | 'error';
  status: 'UNREAD' | 'READ' | 'ARCHIVED';
  link: string | null;
  created_at: string;
}

// Map the backend's granular type to the frontend's simplified type
const mapNotificationFromBackend = (
  backendNotification: BackendNotification
): Notification => {
  // If the type is already a valid frontend type, use it directly
  if (['info', 'warning', 'error'].includes(backendNotification.type)) {
    return backendNotification as Notification;
  }

  let type: 'info' | 'warning' | 'error' = 'info';
  switch (backendNotification.type) {
    case 'PAYMENT_ISSUE':
    case 'ACCOUNT_ALERT':
      type = 'error';
      break;
    case 'PROPOSAL_REJECTED':
    case 'PROPOSAL_WITHDRAWN':
      type = 'warning';
      break;
    default:
      type = 'info';
  }

  return {
    ...backendNotification,
    type,
  };
};

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface ClientToServerEvents {
  // No client-to-server events for simple notifications stream in this setup
}

interface ServerToClientEvents {
  connected: (data: { userId: string; message: string }) => void;
  error: (errorMessage: string) => void;
  'new-notification': (backendNotification: BackendNotification) => void;
}

export function useNotificationsStream({
  onNotifications,
  accountIds,
  enabled,
}: {
  onNotifications: (notifications: Notification[]) => unknown; // This callback expects an array
  accountIds: string[];
  enabled: boolean;
}) {
  const socketRef = useRef<Socket<
    ServerToClientEvents,
    ClientToServerEvents
  > | null>(null);

  const onNotificationsRef = useRef(onNotifications);
  useEffect(() => {
    onNotificationsRef.current = onNotifications;
  }, [onNotifications]);

  useEffect(() => {
    if (!enabled || accountIds.length === 0) {
      if (socketRef.current) {
        console.log('Notifications Stream: Disconnecting socket.');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.log('Notifications Stream: No authentication token found.');
      return;
    }

    const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
      `${process.env.NEXT_PUBLIC_API_URL}/notifications`,
      {
        auth: {
          token: token,
        },
        transports: ['websocket'],
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      }
    );

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Notifications Socket.io connected:', socket.id);
    });

    socket.on('new-notification', (backendNotification) => {
      console.log(
        'Notifications Stream: Received new notification:',
        backendNotification
      );
      const frontendNotification =
        mapNotificationFromBackend(backendNotification);
      onNotificationsRef.current([frontendNotification]);
    });

    socket.on('error', (errorMessage) => {
      console.error('Notifications Socket.io Error:', errorMessage);
    });

    socket.on('disconnect', (reason) => {
      console.log('Notifications Socket.io disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('Notifications Socket.io connection error:', err.message);
    });

    return () => {
      if (socketRef.current) {
        console.log('Notifications Stream: Cleaning up socket.');
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [enabled, accountIds]);
}
