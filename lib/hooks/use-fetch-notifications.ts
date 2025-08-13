import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNotificationsStream } from './use-notifications-stream';

type Notification = {
  id: number;
  body: string;
  dismissed: boolean;
  type: 'info' | 'warning' | 'error';
  created_at: string;
  link: string | null;
};

export function useFetchNotifications({
  onNotifications,
  accountIds,
  realtime,
}: {
  onNotifications: (notifications: Notification[]) => unknown;
  accountIds: string[];
  realtime: boolean;
}) {
  const { data: initialNotifications } = useFetchInitialNotifications({
    accountIds,
  });

  useNotificationsStream({
    onNotifications,
    accountIds,
    enabled: realtime,
  });

  useEffect(() => {
    if (initialNotifications) {
      onNotifications(initialNotifications);
    }
  }, [initialNotifications, onNotifications]);
}

function useFetchInitialNotifications(props: { accountIds: string[] }) {
  return useQuery<Notification[]>({
    queryKey: ['notifications', ...props.accountIds],
    queryFn: async () => {
      const response = await fetch(
        `/api/notifications?accountIds=${props.accountIds.join(',')}&dismissed=false&limit=10`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }

      return response.json();
    },
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}
