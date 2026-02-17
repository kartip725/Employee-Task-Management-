import api from './api';
import { localStorageData } from './localStorageData';

const USE_LOCAL_STORAGE = false; // Set to false when backend is ready

export const departmentService = {
  getAllDepartments: async () => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.getDepartments());
    }
    const response = await api.get('/departments');
    return response.data;
  },

  getDepartmentById: async (id) => {
    if (USE_LOCAL_STORAGE) {
      const departments = localStorageData.getDepartments();
      return Promise.resolve(departments.find(d => d.id === id));
    }
    const response = await api.get(`/departments/${id}`);
    return response.data;
  },

  addDepartment: async (departmentData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.addDepartment(departmentData));
    }
    const response = await api.post('/departments', departmentData);
    return response.data;
  },

  updateDepartment: async (id, departmentData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.updateDepartment(id, departmentData));
    }
    const response = await api.put(`/departments/${id}`, departmentData);
    return response.data;
  },

  deleteDepartment: async (id) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(localStorageData.deleteDepartment(id));
    }
    const response = await api.delete(`/departments/${id}`);
    return response.data;
  },
};
