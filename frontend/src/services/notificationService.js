import api from './api';
import { localStorageData } from './localStorageData';

const USE_LOCAL_STORAGE = false; // Set to false when backend is ready

export const notificationService = {
  getAllNotifications: async () => {
    if (USE_LOCAL_STORAGE) {
      const currentUser = JSON.parse(localStorage.getItem('task_management_current_user'));
      if (!currentUser) return Promise.resolve([]);
      return Promise.resolve(localStorageData.getNotifications(currentUser.id));
    }
    const response = await api.get('/notifications');
    return response.data;
  },

  getUnreadNotifications: async () => {
    if (USE_LOCAL_STORAGE) {
      const currentUser = JSON.parse(localStorage.getItem('task_management_current_user'));
      if (!currentUser) return Promise.resolve([]);
      return Promise.resolve(localStorageData.getUnreadNotifications(currentUser.id));
    }
    const response = await api.get('/notifications/unread');
    return response.data;
  },

  markAsRead: async (id) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.markAsRead(id));
    }
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    if (USE_LOCAL_STORAGE) {
      // Mark all as read for current user
      return Promise.resolve({ message: 'All notifications marked as read' });
    }
    const response = await api.put('/notifications/read-all');
    return response.data;
  },

  deleteNotification: async (id) => {
    if (USE_LOCAL_STORAGE) {
      // Simulate delete
      return Promise.resolve({ message: 'Notification deleted' });
    }
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },
};
