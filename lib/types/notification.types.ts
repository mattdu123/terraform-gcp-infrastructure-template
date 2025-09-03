// src/types/notification.types.ts

// Define the NotificationStatus enum (matching Prisma)
export type NotificationStatus = 'UNREAD' | 'READ' | 'ARCHIVED';

// Define the Notification type for the frontend
export type Notification = {
  id: string; // Frontend often uses string IDs for consistency (e.g., from Socket.io or UUIDs), even if backend is int.
  // We'll convert Prisma's Int to string for the frontend.
  title: string;
  message: string; // Corresponds to Prisma's 'message' field
  type: 'info' | 'warning' | 'error'; // Mapping from Prisma's NotificationType
  status: NotificationStatus; // Explicitly include status
  link: string | null;
  created_at: string; // ISO string format
};
