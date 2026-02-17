// Local Storage Data Service for Tasks, Departments, etc.
// This simulates backend data storage using localStorage

const TASKS_KEY = 'task_management_tasks';
const DEPARTMENTS_KEY = 'task_management_departments';
const NOTIFICATIONS_KEY = 'task_management_notifications';

// Initialize default data
const initializeDefaultData = () => {
  // Initialize departments
  if (!localStorage.getItem(DEPARTMENTS_KEY)) {
    const defaultDepartments = [
      { id: 1, name: 'Development', description: 'Software Development Team' },
      { id: 2, name: 'Operations', description: 'Operations Team' },
      { id: 3, name: 'Administration', description: 'Admin Team' },
      { id: 4, name: 'HR', description: 'Human Resources' },
      { id: 5, name: 'Sales', description: 'Sales Team' },
    ];
    localStorage.setItem(DEPARTMENTS_KEY, JSON.stringify(defaultDepartments));
  }

  // Initialize tasks
  if (!localStorage.getItem(TASKS_KEY)) {
    const defaultTasks = [
      {
        id: 1,
        title: 'Complete Project Documentation',
        description: 'Write comprehensive documentation for the new project',
        assignedTo: 3,
        employeeName: 'Jane Employee',
        priority: 'high',
        status: 'in progress',
        startDate: '2024-01-01',
        endDate: '2024-01-15',
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        title: 'Review Code Changes',
        description: 'Review and approve pending pull requests',
        assignedTo: 3,
        employeeName: 'Jane Employee',
        priority: 'medium',
        status: 'pending',
        startDate: '2024-01-05',
        endDate: '2024-01-10',
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(TASKS_KEY, JSON.stringify(defaultTasks));
  }

  // Initialize notifications
  if (!localStorage.getItem(NOTIFICATIONS_KEY)) {
    const defaultNotifications = [
      {
        id: 1,
        userId: 3,
        type: 'task_assigned',
        title: 'New Task Assigned',
        message: 'You have been assigned a new task: Complete Project Documentation',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(defaultNotifications));
  }
};

initializeDefaultData();

export const localStorageData = {
  // Tasks
  getTasks: () => {
    return JSON.parse(localStorage.getItem(TASKS_KEY) || '[]');
  },

  getTaskById: (id) => {
    const tasks = JSON.parse(localStorage.getItem(TASKS_KEY) || '[]');
    return tasks.find(t => t.id === parseInt(id));
  },

  getTasksByEmployee: (employeeId) => {
    const tasks = JSON.parse(localStorage.getItem(TASKS_KEY) || '[]');
    return tasks.filter(t => t.assignedTo === employeeId);
  },

  addTask: (taskData) => {
    const tasks = JSON.parse(localStorage.getItem(TASKS_KEY) || '[]');
    const newTask = {
      id: tasks.length + 1,
      ...taskData,
      createdAt: new Date().toISOString(),
    };
    tasks.push(newTask);
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    return newTask;
  },

  updateTask: (id, taskData) => {
    const tasks = JSON.parse(localStorage.getItem(TASKS_KEY) || '[]');
    const index = tasks.findIndex(t => t.id === parseInt(id));
    if (index !== -1) {
      tasks[index] = { ...tasks[index], ...taskData };
      localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
      return tasks[index];
    }
    return null;
  },

  deleteTask: (id) => {
    const tasks = JSON.parse(localStorage.getItem(TASKS_KEY) || '[]');
    const filteredTasks = tasks.filter(t => t.id !== parseInt(id));
    localStorage.setItem(TASKS_KEY, JSON.stringify(filteredTasks));
    return true;
  },

  // Departments
  getDepartments: () => {
    return JSON.parse(localStorage.getItem(DEPARTMENTS_KEY) || '[]');
  },

  addDepartment: (deptData) => {
    const departments = JSON.parse(localStorage.getItem(DEPARTMENTS_KEY) || '[]');
    const newDept = {
      id: departments.length + 1,
      ...deptData,
    };
    departments.push(newDept);
    localStorage.setItem(DEPARTMENTS_KEY, JSON.stringify(departments));
    return newDept;
  },

  updateDepartment: (id, deptData) => {
    const departments = JSON.parse(localStorage.getItem(DEPARTMENTS_KEY) || '[]');
    const index = departments.findIndex(d => d.id === parseInt(id));
    if (index !== -1) {
      departments[index] = { ...departments[index], ...deptData };
      localStorage.setItem(DEPARTMENTS_KEY, JSON.stringify(departments));
      return departments[index];
    }
    return null;
  },

  deleteDepartment: (id) => {
    const departments = JSON.parse(localStorage.getItem(DEPARTMENTS_KEY) || '[]');
    const filteredDepts = departments.filter(d => d.id !== parseInt(id));
    localStorage.setItem(DEPARTMENTS_KEY, JSON.stringify(filteredDepts));
    return true;
  },

  // Notifications
  getNotifications: (userId) => {
    const notifications = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    return notifications.filter(n => n.userId === userId);
  },

  getUnreadNotifications: (userId) => {
    const notifications = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    return notifications.filter(n => n.userId === userId && !n.isRead);
  },

  markAsRead: (id) => {
    const notifications = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    const index = notifications.findIndex(n => n.id === parseInt(id));
    if (index !== -1) {
      notifications[index].isRead = true;
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    }
    return true;
  },

  addNotification: (notificationData) => {
    const notifications = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || '[]');
    const newNotification = {
      id: notifications.length + 1,
      ...notificationData,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    notifications.push(newNotification);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    return newNotification;
  },
};
