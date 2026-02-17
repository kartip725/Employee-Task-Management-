import api from './api';

const USE_LOCAL_STORAGE = false; // Set to false when backend is ready

// Local Storage Keys
const PROJECTS_KEY = 'task_management_projects';

// Initialize default projects
const initializeDefaultProjects = () => {
  if (typeof window === 'undefined') return;
  
  const projects = localStorage.getItem(PROJECTS_KEY);
  if (!projects) {
    const defaultProjects = [
      {
        id: 1,
        name: 'Website Redesign',
        description: 'Complete redesign of company website',
        startDate: '2024-01-01',
        endDate: '2024-03-31',
        status: 'in progress',
        priority: 'high',
        budget: 50000,
        managerId: 2,
        managerName: 'John Manager',
        teamMembers: [3],
        progress: 45,
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        name: 'Mobile App Development',
        description: 'Develop mobile application for iOS and Android',
        startDate: '2024-02-01',
        endDate: '2024-06-30',
        status: 'in progress',
        priority: 'high',
        budget: 100000,
        managerId: 2,
        managerName: 'John Manager',
        teamMembers: [3],
        progress: 25,
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(defaultProjects));
  }
};

initializeDefaultProjects();

// Local Storage Functions
const getProjectsLocal = () => {
  return JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]');
};

const getProjectByIdLocal = (id) => {
  const projects = getProjectsLocal();
  return projects.find(p => p.id === parseInt(id));
};

const addProjectLocal = (projectData) => {
  const projects = getProjectsLocal();
  const newProject = {
    id: projects.length + 1,
    ...projectData,
    progress: 0,
    createdAt: new Date().toISOString(),
  };
  projects.push(newProject);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  return newProject;
};

const updateProjectLocal = (id, projectData) => {
  const projects = getProjectsLocal();
  const index = projects.findIndex(p => p.id === parseInt(id));
  if (index !== -1) {
    projects[index] = { ...projects[index], ...projectData };
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    return projects[index];
  }
  return null;
};

const deleteProjectLocal = (id) => {
  const projects = getProjectsLocal();
  const filteredProjects = projects.filter(p => p.id !== parseInt(id));
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(filteredProjects));
  return true;
};

const getProjectsByManagerLocal = (managerId) => {
  const projects = getProjectsLocal();
  return projects.filter(p => p.managerId === parseInt(managerId));
};

export const projectService = {
  getAllProjects: async (params = {}) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(getProjectsLocal());
    }
    const response = await api.get('/projects', { params });
    return response.data.data || response.data;
  },

  getProjectById: async (id) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(getProjectByIdLocal(id));
    }
    const response = await api.get(`/projects/${id}`);
    return response.data.data || response.data;
  },

  getProjectsByManager: async (managerId) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(getProjectsByManagerLocal(managerId));
    }
    const response = await api.get(`/projects?manager_id=${managerId}`);
    return response.data.data || response.data;
  },

  addProject: async (projectData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(addProjectLocal(projectData));
    }
    const response = await api.post('/projects', projectData);
    return response.data;
  },

  updateProject: async (id, projectData) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(updateProjectLocal(id, projectData));
    }
    const response = await api.put(`/projects/${id}`, projectData);
    return response.data;
  },

  deleteProject: async (id) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(deleteProjectLocal(id));
    }
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },

  updateProgress: async (id, progress) => {
    if (USE_LOCAL_STORAGE) {
      return Promise.resolve(updateProjectLocal(id, { progress }));
    }
    const response = await api.put(`/projects/${id}`, { progress });
    return response.data;
  },

  getProjectStats: async () => {
    if (USE_LOCAL_STORAGE) {
      const projects = getProjectsLocal();
      return Promise.resolve({
        total: projects.length,
        active: projects.filter(p => p.status === 'in progress').length,
        testing: projects.filter(p => p.status === 'testing').length,
        completed: projects.filter(p => p.status === 'completed').length,
        onHold: projects.filter(p => p.status === 'on hold').length,
      });
    }
    const response = await api.get('/projects/stats');
    return response.data.data || response.data;
  },
};
