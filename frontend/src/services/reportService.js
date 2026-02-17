import api from './api';

export const reportService = {
  getEmployeePerformance: async (employeeId, startDate, endDate) => {
    const response = await api.get('/reports/employee-performance', {
      params: { employeeId, startDate, endDate },
    });
    return response.data;
  },

  getTaskStatusReport: async (startDate, endDate) => {
    const response = await api.get('/reports/task-status', {
      params: { startDate, endDate },
    });
    return response.data;
  },

  getMonthlyReport: async (month, year) => {
    const response = await api.get('/reports/monthly', {
      params: { month, year },
    });
    return response.data;
  },

  getDepartmentReport: async (departmentId) => {
    const response = await api.get(`/reports/department/${departmentId}`);
    return response.data;
  },

  exportToPDF: async (reportType, params) => {
    const response = await api.get(`/reports/export/pdf/${reportType}`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  exportToExcel: async (reportType, params) => {
    const response = await api.get(`/reports/export/excel/${reportType}`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};
