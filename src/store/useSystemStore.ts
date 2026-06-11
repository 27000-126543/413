import { create } from 'zustand';
import type { ServerNode, MonitorLog, Notification, SystemConfig, MonthlyReport } from '@/types';
import { MOCK_SERVER_NODES, MOCK_MONITOR_LOGS, MOCK_NOTIFICATIONS, MOCK_SYSTEM_CONFIG, MOCK_MONTHLY_REPORTS } from '@/mocks/data';

interface SystemState {
  servers: ServerNode[];
  monitorLogs: MonitorLog[];
  notifications: Notification[];
  reports: MonthlyReport[];
  config: SystemConfig;
  unreadCount: number;
  fetchServers: () => Promise<void>;
  fetchMonitorLogs: () => Promise<void>;
  fetchNotifications: (userId?: string) => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllRead: (userId?: string) => void;
  fetchReports: () => Promise<void>;
  updateConfig: (partialConfig: Partial<SystemConfig>) => void;
}

export const useSystemStore = create<SystemState>((set, get) => ({
  servers: [],
  monitorLogs: [],
  notifications: [],
  reports: [],
  config: { ...MOCK_SYSTEM_CONFIG },
  unreadCount: 0,

  fetchServers: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ servers: [...MOCK_SERVER_NODES] });
  },

  fetchMonitorLogs: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ monitorLogs: [...MOCK_MONITOR_LOGS] });
  },

  fetchNotifications: async (userId) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const filtered = userId
      ? MOCK_NOTIFICATIONS.filter((n) => n.userId === userId)
      : [...MOCK_NOTIFICATIONS];
    const unread = filtered.filter((n) => !n.isRead).length;
    set({ notifications: filtered, unreadCount: unread });
  },

  markNotificationRead: (id) => {
    set((state) => {
      const notifications = state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      const unreadCount = notifications.filter((n) => !n.isRead).length;
      return { notifications, unreadCount };
    });
  },

  markAllRead: (userId) => {
    set((state) => {
      const notifications = state.notifications.map((n) =>
        !userId || n.userId === userId ? { ...n, isRead: true } : n
      );
      return { notifications, unreadCount: 0 };
    });
  },

  fetchReports: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ reports: [...MOCK_MONTHLY_REPORTS] });
  },

  updateConfig: (partialConfig) => {
    set((state) => ({
      config: { ...state.config, ...partialConfig },
    }));
  },
}));
