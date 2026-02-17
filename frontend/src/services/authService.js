import api from './api';

// Toggle between local storage and API
const USE_LOCAL_STORAGE = false; // Set to false when backend is ready

// Local Storage Keys
const USERS_KEY = 'task_management_users';
const CURRENT_USER_KEY = 'task_management_current_user';
const TOKEN_KEY = 'task_management_token';

// Initialize default users
const initializeDefaultUsers = () => {
  if (typeof window === 'undefined') return;
  
  const users = localStorage.getItem(USERS_KEY);
  if (!users) {
    const defaultUsers = [
      {
        id: 1,
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        phone: '1234567890',
        department: 'Administration',
        role: 'admin',
        status: 'active',
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        name: 'John Manager',
        email: 'manager@example.com',
        password: 'manager123',
        phone: '1234567891',
        department: 'Operations',
        role: 'manager',
        status: 'active',
        createdAt: new Date().toISOString(),
      },
      {
        id: 3,
        name: 'Jane Employee',
        email: 'employee@example.com',
        password: 'employee123',
        phone: '1234567892',
        department: 'Development',
        role: 'employee',
        status: 'active',
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  }
};

// Initialize on load
initializeDefaultUsers();

// Local Storage Auth Functions
const localLogin = (email, password) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const user = users.find(u => u.email === email && u.password === password);
      
      if (user) {
        const token = 'local_token_' + Date.now();
        const userData = { ...user };
        delete userData.password;
        
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userData));
        
        resolve({ token, user: userData });
      } else {
        reject({ response: { data: { message: 'Invalid email or password' } } });
      }
    }, 300);
  });
};

const localRegister = (userData) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      
      if (users.find(u => u.email === userData.email)) {
        reject({ response: { data: { message: 'Email already registered' } } });
        return;
      }
      
      const newUser = {
        id: users.length + 1,
        ...userData,
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      
      users.push(newUser);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      
      resolve({ message: 'Registration successful' });
    }, 300);
  });
};

const localForgotPassword = (email) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      const user = users.find(u => u.email === email);
      
      if (user) {
        console.log('Password reset link sent to:', email);
        resolve({ message: 'Password reset link sent to your email' });
      } else {
        reject({ response: { data: { message: 'Email not found' } } });
      }
    }, 300);
  });
};

const localResetPassword = (token, newPassword) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ message: 'Password reset successful' });
    }, 300);
  });
};

export const authService = {
  login: async (email, password) => {
    if (USE_LOCAL_STORAGE) {
      return localLogin(email, password);
    }
    const response = await api.post('/auth/login', { email, password });
    const { token, user } = response.data;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return response.data;
  },

  register: async (userData) => {
    if (USE_LOCAL_STORAGE) {
      return localRegister(userData);
    }
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  forgotPassword: async (email) => {
    if (USE_LOCAL_STORAGE) {
      return localForgotPassword(email);
    }
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token, newPassword) => {
    if (USE_LOCAL_STORAGE) {
      return localResetPassword(token, newPassword);
    }
    const response = await api.post('/auth/reset-password', { token, newPassword });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: () => {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  getToken: () => {
    return localStorage.getItem(TOKEN_KEY);
  },
};
