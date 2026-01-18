"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Notification, NotificationState } from "@/types/notification";

interface NotificationContextValue extends NotificationState {
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
  setNotifications: (notifications: Notification[]) => void;
  setLoading: (isLoading: boolean) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

interface NotificationProviderProps {
  children: ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [state, setState] = useState<NotificationState>({
    notifications: [],
    unreadCount: 0,
    isLoading: false,
  });

  const addNotification = useCallback((notification: Notification) => {
    setState((prev) => ({
      notifications: [notification, ...prev.notifications],
      unreadCount: notification.isRead ? prev.unreadCount : prev.unreadCount + 1,
      isLoading: prev.isLoading,
    }));
  }, []);

  const markAsRead = useCallback((id: string) => {
    setState((prev) => {
      const notification = prev.notifications.find((n) => n.id === id);
      if (!notification || notification.isRead) return prev;

      return {
        notifications: prev.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true } : n
        ),
        unreadCount: Math.max(0, prev.unreadCount - 1),
        isLoading: prev.isLoading,
      };
    });
  }, []);

  const markAllAsRead = useCallback(() => {
    setState((prev) => ({
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
      isLoading: prev.isLoading,
    }));
  }, []);

  const removeNotification = useCallback((id: string) => {
    setState((prev) => {
      const notification = prev.notifications.find((n) => n.id === id);
      return {
        notifications: prev.notifications.filter((n) => n.id !== id),
        unreadCount:
          notification && !notification.isRead
            ? Math.max(0, prev.unreadCount - 1)
            : prev.unreadCount,
        isLoading: prev.isLoading,
      };
    });
  }, []);

  const clearAll = useCallback(() => {
    setState({
      notifications: [],
      unreadCount: 0,
      isLoading: false,
    });
  }, []);

  const setNotifications = useCallback((notifications: Notification[]) => {
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    setState({
      notifications,
      unreadCount,
      isLoading: false,
    });
  }, []);

  const setLoading = useCallback((isLoading: boolean) => {
    setState((prev) => ({ ...prev, isLoading }));
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        ...state,
        addNotification,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAll,
        setNotifications,
        setLoading,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return context;
}
