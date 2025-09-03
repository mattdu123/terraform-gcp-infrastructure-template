import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNotificationsStream } from './use-notifications-stream';
import { Notification } from '@/lib/types/notification.types';
import { useApiClient } from './use-api-client';

export function useFetchNotifications({
  onNotifications,
  userId, // Changed from accountIds to a single userId
  realtime,
}: {
  onNotifications: (notifications: Notification[]) => unknown;
  userId: string; // Changed from a string array to a single string
  realtime: boolean;
}) {
  const { data: initialNotifications } = useFetchInitialNotifications({
    userId,
  });

  useNotificationsStream({
    onNotifications,
    accountIds: [userId], // Retaining accountIds for the stream, as it expects a string array
    enabled: realtime,
  });

  useEffect(() => {
    if (initialNotifications) {
      onNotifications(initialNotifications);
    }
  }, [initialNotifications, onNotifications]);
}

function useFetchInitialNotifications(props: { userId: string }) {
  const apiClient = useApiClient();
  return useQuery<Notification[]>({
    queryKey: ['notifications', props.userId], // Updated query key
    queryFn: async () => {
      // API call now uses 'status' and 'limit' as per your backend
      const response = await apiClient.get(
        `/notifications?status=UNREAD&limit=10`
      );

      return response.data as Notification[];
    },
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}
