import api from './api';
import { localStorageData } from './localStorageData';

const USE_LOCAL_STORAGE = false; // Set to false when backend is ready

export const taskService = {
  getAllTasks: async (params = {}) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.getTasks());
    }
    const response = await api.get('/tasks', { params });
    return response.data.data || response.data;
  },

  getTaskById: async (id) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.getTaskById(id));
    }
    const response = await api.get(`/tasks/${id}`);
    return response.data.data || response.data;
  },

  getTasksByEmployee: async (employeeId) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.getTasksByEmployee(employeeId));
    }
    const response = await api.get(`/tasks?assigned_to=${employeeId}`);
    return response.data.data || response.data;
  },

  addTask: async (taskData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.addTask(taskData));
    }
    const response = await api.post('/tasks', taskData);
    return response.data;
  },

  updateTask: async (id, taskData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.updateTask(id, taskData));
    }
    const response = await api.put(`/tasks/${id}`, taskData);
    return response.data;
  },

  updateTaskStatus: async (id, status) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.updateTask(id, { status }));
    }
    const response = await api.put(`/tasks/${id}`, { status });
    return response.data;
  },

  deleteTask: async (id) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.deleteTask(id));
    }
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },

  getTaskStats: async () => {
    if (USE_LOCAL_STORAGE) {
      const tasks = localStorageData.getTasks();
      return Promise.resolve({
        total: tasks.length,
        completed: tasks.filter(t => t.status === 'completed').length,
        pending: tasks.filter(t => t.status === 'pending').length,
        inProgress: tasks.filter(t => t.status === 'in progress').length,
      });
    }
    const response = await api.get('/tasks/stats');
    return response.data.data || response.data;
  },
};
