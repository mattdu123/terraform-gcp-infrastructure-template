import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

type Notification = {
  id: number;
  body: string;
  dismissed: boolean;
  type: 'info' | 'warning' | 'error';
  created_at: string;
  link: string | null;
};

export function useNotificationsStream(params: {
  onNotifications: (notifications: Notification[]) => void;
  accountIds: string[];
  enabled: boolean;
}) {
  const { data: notifications } = useQuery<Notification[]>({
    enabled: params.enabled,
    queryKey: ['notifications', ...params.accountIds],
    queryFn: async () => {
      // TODO: Replace with your actual API endpoint
      const response = await fetch(
        `/api/notifications?accountIds=${params.accountIds.join(',')}`
      );
      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }
      return response.json();
    },
    refetchInterval: 30000, // Poll every 30 seconds
  });

  useEffect(() => {
    if (notifications) {
      params.onNotifications(notifications);
    }
  }, [notifications, params.onNotifications]);
}
