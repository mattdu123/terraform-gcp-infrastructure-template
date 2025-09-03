import { useCallback } from 'react';
import { NotificationStatus } from '@/lib/types/notification.types';
import { useApiClient } from './use-api-client';

export function useDismissNotification() {
  // Update the parameter to accept a new status
  const apiClient = useApiClient();
  const dismiss = useCallback(
    async (notificationId: string, newStatus: NotificationStatus) => {
      try {
        const response = await apiClient.post(
          `/notifications/${notificationId}/dismiss`,
          {
            notificationId: notificationId, // Send ID in body for NestJS @Body
            status: newStatus, // Send the new status
          }
        );

        if (!response.data) {
          throw new Error('Failed to update notification status');
        }
        console.log(
          `Notification ${notificationId} status updated to ${newStatus} successfully.`
        );
      } catch (error) {
        console.error(
          `Error updating notification ${notificationId} to ${newStatus}:`,
          error
        );
      }
    },
    []
  );

  return dismiss;
}
