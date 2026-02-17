import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import './DashboardLayout.css';

const DashboardLayout = ({ children, role }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getMenuItems = () => {
    if (role === 'admin') {
      return [
        { icon: 'bi-speedometer2', label: 'Dashboard', path: '/admin-dashboard' },
        { icon: 'bi-people', label: 'Employees', path: '/employees' },
        { icon: 'bi-folder', label: 'Projects', path: '/projects' },
        { icon: 'bi-list-task', label: 'Tasks', path: '/admin-dashboard' },
        { icon: 'bi-plus-circle', label: 'Add Task', path: '/add-task' },
        { icon: 'bi-file-earmark-bar-graph', label: 'Reports', path: '/reports' },
        { icon: 'bi-clock-history', label: 'Activity Logs', path: '/activity-logs' },
        { icon: 'bi-gear', label: 'Settings', path: '/settings' },
        { icon: 'bi-person', label: 'Profile', path: '/profile' },
      ];
    } else if (role === 'manager') {
      return [
        { icon: 'bi-speedometer2', label: 'Dashboard', path: '/manager-dashboard' },
        { icon: 'bi-folder', label: 'Projects', path: '/projects' },
        { icon: 'bi-list-task', label: 'Team Tasks', path: '/manager-dashboard' },
        { icon: 'bi-plus-circle', label: 'Add Task', path: '/add-task' },
        { icon: 'bi-file-earmark-bar-graph', label: 'Reports', path: '/reports' },
        { icon: 'bi-person', label: 'Profile', path: '/profile' },
      ];
    } else {
      return [
        { icon: 'bi-speedometer2', label: 'Dashboard', path: '/employee-dashboard' },
        { icon: 'bi-folder', label: 'Projects', path: '/projects' },
        { icon: 'bi-list-task', label: 'My Tasks', path: '/employee-dashboard' },
        { icon: 'bi-person', label: 'Profile', path: '/profile' },
      ];
    }
  };

  return (
    <div className="dashboard-container">
      <div className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h4><i className="bi bi-clipboard-check me-2"></i>Task Manager</h4>
        </div>
        <nav className="sidebar-nav">
          {getMenuItems().map((item, index) => (
            <Link key={index} to={item.path} className="nav-item">
              <i className={`bi ${item.icon} me-2`}></i>
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>
      </div>

      <div className={`main-content ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <header className="top-header">
          <button className="btn btn-link" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <i className="bi bi-list fs-4"></i>
          </button>
          <div className="user-info">
            <NotificationBell />
            <span className="me-3 ms-3">
              <i className="bi bi-person-circle me-2"></i>
              {user?.name}
            </span>
            <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-1"></i>
              Logout
            </button>
          </div>
        </header>
        <main className="content-area">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
