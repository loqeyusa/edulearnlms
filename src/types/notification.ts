export type NotificationType =
  | "SYSTEM"
  | "COURSE"
  | "ASSIGNMENT"
  | "QUIZ"
  | "GRADE"
  | "ANNOUNCEMENT";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
}
