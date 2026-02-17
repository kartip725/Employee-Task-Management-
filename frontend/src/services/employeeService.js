import api from './api';

const USE_LOCAL_STORAGE = false; // Set to false when backend is ready

// Local Storage Keys
const USERS_KEY = 'task_management_users';

// Local Storage Functions
const getAllUsersLocal = () => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  return users.map(u => {
    const { password, ...userWithoutPassword } = u;
    return userWithoutPassword;
  });
};

const getUserByIdLocal = (id) => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const user = users.find(u => u.id === parseInt(id));
  if (user) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  return null;
};

const addUserLocal = (userData) => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const newUser = {
    id: users.length + 1,
    ...userData,
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  const { password, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
};

const updateUserLocal = (id, userData) => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const index = users.findIndex(u => u.id === parseInt(id));
  if (index !== -1) {
    users[index] = { ...users[index], ...userData };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    const { password, ...userWithoutPassword } = users[index];
    return userWithoutPassword;
  }
  return null;
};

const deleteUserLocal = (id) => {
  const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  const filteredUsers = users.filter(u => u.id !== parseInt(id));
  localStorage.setItem(USERS_KEY, JSON.stringify(filteredUsers));
  return true;
};

export const employeeService = {
  getAllEmployees: async (params = {}) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(getAllUsersLocal());
    }
    const response = await api.get('/employees', { params });
    return response.data.data || response.data;
  },

  getEmployeeById: async (id) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(getUserByIdLocal(id));
    }
    const response = await api.get(`/employees/${id}`);
    return response.data.data || response.data;
  },

  addEmployee: async (employeeData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(addUserLocal(employeeData));
    }
    const response = await api.post('/employees', employeeData);
    return response.data;
  },

  updateEmployee: async (id, employeeData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(updateUserLocal(id, employeeData));
    }
    const response = await api.put(`/employees/${id}`, employeeData);
    return response.data;
  },

  deleteEmployee: async (id) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(deleteUserLocal(id));
    }
    const response = await api.delete(`/employees/${id}`);
    return response.data;
  },

  updateProfile: async (id, profileData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(updateUserLocal(id, profileData));
    }
    const response = await api.put(`/employees/${id}`, profileData);
    return response.data;
  },

  changePassword: async (id, passwordData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve({ message: 'Password changed successfully' });
    }
    const response = await api.put(`/employees/${id}/password`, passwordData);
    return response.data;
  },
};
