import api from './api';

export const activityLogService = {
  getAllLogs: async (page = 1, limit = 50) => {
    const response = await api.get('/activity-logs', {
      params: { page, limit },
    });
    return response.data;
  },

  getLogsByUser: async (userId) => {
    const response = await api.get(`/activity-logs/user/${userId}`);
    return response.data;
  },

  getLogsByType: async (type) => {
    const response = await api.get('/activity-logs/type', {
      params: { type },
    });
    return response.data;
  },

  createLog: async (logData) => {
    const response = await api.post('/activity-logs', logData);
    return response.data;
  },
};
