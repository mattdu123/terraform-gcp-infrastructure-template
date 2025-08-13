import { useCallback } from 'react';

export function useDismissNotification() {
  return useCallback(async (notificationId: number) => {
    const response = await fetch(
      `/api/notifications/${notificationId}/dismiss`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to dismiss notification');
    }
  }, []);
}
