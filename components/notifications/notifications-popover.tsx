'use client';

import { useCallback, useEffect, useState } from 'react';

import { Bell, CircleAlert, Info, TriangleAlert, XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/shadcn/button';
import { Divider } from '@/components/ui/shadcn/divider';
import { If } from '@/components/ui/bcm/if';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/shadcn/popover';
import { cn } from '@/lib/utils/cn';

import { useDismissNotification } from '@/lib/hooks/use-dismiss-notification';
import { useFetchNotifications } from '@/lib/hooks/use-fetch-notifications';
import { Notification } from '@/lib/types/notification.types';

export function NotificationsPopover(params: {
  realtime: boolean;
  userId: string;
  onClick?: (notification: Notification) => void;
}) {
  const { i18n, t } = useTranslation();

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const onNotifications = useCallback(
    (newNotifications: Notification[] | Notification) => {
      const notificationsToAdd = Array.isArray(newNotifications)
        ? newNotifications
        : [newNotifications];

      setNotifications((existing) => {
        // Create a Set of existing IDs for efficient lookup
        const uniqueExistingIds = new Set(
          existing.map((notification) => notification.id)
        );

        const notificationsFiltered = notificationsToAdd.filter(
          (notification) => !uniqueExistingIds.has(notification.id)
        );

        // Prepend new notifications to avoid sorting on every update
        const updatedNotifications = [...notificationsFiltered, ...existing];

        // Keep only UNREAD notifications in the popover
        return updatedNotifications.filter((n) => n.status === 'UNREAD');
      });
    },
    []
  );

  const dismissNotification = useDismissNotification();

  useFetchNotifications({
    onNotifications,
    userId: params.userId,
    realtime: params.realtime,
  });

  const timeAgo = (createdAt: string) => {
    const date = new Date(createdAt);
    const now = new Date();
    const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    const formatter = new Intl.RelativeTimeFormat(i18n.language, {
      numeric: 'auto',
    });

    if (diffSeconds < 60) {
      return t('common:justNow');
    }
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) {
      return formatter.format(-diffMinutes, 'minute');
    }
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) {
      return formatter.format(-diffHours, 'hour');
    }
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 30) {
      return formatter.format(-diffDays, 'day');
    }
    const diffMonths = Math.floor(diffDays / 30);
    if (diffMonths < 12) {
      return formatter.format(-diffMonths, 'month');
    }
    const diffYears = Math.floor(diffMonths / 12);
    return formatter.format(-diffYears, 'year');
  };

  useEffect(() => {
    return () => {
      setNotifications([]);
    };
  }, []);

  // Filter for unread notifications to show in the badge count
  const unreadNotifications = notifications.filter(
    (n) => n.status === 'UNREAD'
  );

  return (
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          className={'relative h-13 w-13 flex items-center justify-center'}
          variant={'ghost'}
        >
          <Bell className={'min-h-4 min-w-4'} />

          <span
            className={cn(
              `fade-in animate-in zoom-in absolute right-1 top-1 mt-0 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[0.65rem] text-white`,
              {
                hidden: !unreadNotifications.length, // Show count for unread
              }
            )}
          >
            {unreadNotifications.length}
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className={'flex w-full max-w-96 flex-col p-0 lg:min-w-64'}
        align={'start'}
        collisionPadding={20}
        sideOffset={10}
      >
        <div className={'flex items-center px-3 py-2 text-sm font-semibold'}>
          {t('common:notifications')}
        </div>

        <Divider />

        <If condition={!notifications.length}>
          <div className={'px-3 py-2 text-sm'}>
            {t('common:noNotifications')}
          </div>
        </If>

        <div
          className={
            'flex max-h-[60vh] flex-col divide-y divide-gray-100 overflow-y-auto dark:divide-gray-800'
          }
        >
          {notifications.map((notification) => {
            const maxChars = 100;

            let displayMessage = t(notification.message, {
              // Use notification.message
              defaultValue: notification.message,
            });

            if (displayMessage.length > maxChars) {
              displayMessage = displayMessage.substring(0, maxChars) + '...';
            }

            const Icon = () => {
              switch (notification.type) {
                case 'warning':
                  return <TriangleAlert className={'h-4 text-yellow-500'} />;
                case 'error':
                  return <CircleAlert className={'text-destructive h-4'} />;
                default:
                  return <Info className={'h-4 text-blue-500'} />;
              }
            };

            return (
              <div
                key={notification.id}
                className={cn(
                  'min-h-18 flex flex-col items-start justify-center space-y-0.5 px-3 py-2',
                  {
                    'bg-blue-50 dark:bg-blue-950/20':
                      notification.status === 'UNREAD', // Highlight unread
                  }
                )}
                onClick={() => {
                  if (params.onClick) {
                    params.onClick(notification);
                  }
                  // Mark as read when clicked
                  dismissNotification(notification.id, 'READ'); // Pass new status
                  setNotifications((prev) =>
                    prev.map((n) =>
                      n.id === notification.id ? { ...n, status: 'READ' } : n
                    )
                  );
                }}
              >
                <div className={'flex w-full items-start justify-between'}>
                  <div
                    className={'flex items-start justify-start space-x-2 py-2'}
                  >
                    <div className={'py-0.5'}>
                      <Icon />
                    </div>

                    <div className={'flex flex-col space-y-1'}>
                      <div className={'font-semibold text-sm'}>
                        {notification.title} {/* Display title here */}
                      </div>
                      <div className={'text-sm'}>
                        <If
                          condition={notification.link}
                          fallback={displayMessage}
                        >
                          {(link) => (
                            <a href={link} className={'hover:underline'}>
                              {displayMessage}
                            </a>
                          )}
                        </If>
                      </div>

                      <span className={'text-muted-foreground text-xs'}>
                        {timeAgo(notification.created_at)}
                      </span>
                    </div>
                  </div>

                  <div className={'py-2'}>
                    <Button
                      className={'max-h-6 max-w-6'}
                      size={'icon'}
                      variant={'ghost'}
                      onClick={(e) => {
                        e.stopPropagation();
                        // Mark as archived when dismissed via X button
                        dismissNotification(notification.id, 'ARCHIVED');
                        setNotifications((prev) =>
                          prev.filter((n) => n.id !== notification.id)
                        ); // Remove from UI
                      }}
                    >
                      <XIcon className={'h-3'} />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
