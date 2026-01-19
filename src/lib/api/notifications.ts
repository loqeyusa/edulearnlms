import { api } from "./client";

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  payload?: Record<string, unknown>;
}

export interface NotificationsResponse {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export const notificationsApi = {
  getNotifications: (params?: { page?: number; limit?: number; unreadOnly?: boolean }) =>
    api.get<NotificationsResponse>("/notifications", params),

  getUnreadCount: () =>
    api.get<UnreadCountResponse>("/notifications/unread-count"),

  markAsRead: (id: string) =>
    api.post(`/notifications/${id}/read`),

  markMultipleAsRead: (notificationIds: string[]) =>
    api.post("/notifications/mark-read", { notificationIds }),
};
