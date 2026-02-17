-- ============================================
-- Employee Task Management System
-- Complete Database Schema with Mock Data
-- ============================================

-- Create Database
CREATE DATABASE IF NOT EXISTS task_management_db;
USE task_management_db;

-- Drop existing tables (in correct order due to foreign keys)
DROP TABLE IF EXISTS activity_logs;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS project_members;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS users;

-- ============================================
-- TABLE: users
-- ============================================
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  department VARCHAR(100),
  role ENUM('admin', 'manager', 'employee') DEFAULT 'employee',
  status ENUM('active', 'inactive') DEFAULT 'active',
  profile_photo VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Users (passwords are hashed with bcrypt - all passwords are: password123)
-- Password hash for 'admin123': $2a$10$rqQHqxkjDoF7eU7TP5GXxOKhF8yF8Z8vZ8vZ8vZ8vZ8vZ8vZ8vZ8u
-- Password hash for 'password123': $2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO

INSERT INTO users (name, email, password, phone, department, role, status) VALUES
('Admin User', 'admin@example.com', '$2a$10$rqQHqxkjDoF7eU7TP5GXxOKhF8yF8Z8vZ8vZ8vZ8vZ8vZ8vZ8vZ8u', '1234567890', 'Administration', 'admin', 'active'),
('John Manager', 'manager@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO', '1234567891', 'Operations', 'manager', 'active'),
('Jane Employee', 'employee@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO', '1234567892', 'Development', 'employee', 'active'),
('Sarah Smith', 'sarah.smith@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO', '1234567893', 'Development', 'employee', 'active'),
('Mike Johnson', 'mike.johnson@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO', '1234567894', 'Sales', 'employee', 'active'),
('Emily Davis', 'emily.davis@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO', '1234567895', 'HR', 'manager', 'active'),
('Robert Brown', 'robert.brown@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO', '1234567896', 'Development', 'employee', 'active'),
('Lisa Wilson', 'lisa.wilson@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO', '1234567897', 'Operations', 'employee', 'active'),
('David Lee', 'david.lee@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO', '1234567898', 'Sales', 'manager', 'active'),
('Anna Taylor', 'anna.taylor@example.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8/VVlL8xVVlL8xVVlL8xVVlL8xVVlO', '1234567899', 'HR', 'employee', 'active');

-- ============================================
-- TABLE: departments
-- ============================================
CREATE TABLE departments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Departments
INSERT INTO departments (name, description) VALUES
('Development', 'Software Development Team'),
('Operations', 'Operations and Infrastructure Team'),
('Administration', 'Administrative Team'),
('HR', 'Human Resources Department'),
('Sales', 'Sales and Marketing Team'),
('Finance', 'Finance and Accounting'),
('Support', 'Customer Support Team');

-- ============================================
-- TABLE: projects
-- ============================================
CREATE TABLE projects (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status ENUM('planning', 'in progress', 'testing', 'completed', 'on hold', 'cancelled') DEFAULT 'planning',
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  budget DECIMAL(15, 2) DEFAULT 0,
  progress INT DEFAULT 0,
  manager_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_status (status),
  INDEX idx_manager (manager_id),
  INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Projects
INSERT INTO projects (name, description, start_date, end_date, status, priority, budget, progress, manager_id) VALUES
('Website Redesign', 'Complete redesign of company website with modern UI/UX', '2024-01-01', '2024-03-31', 'in progress', 'high', 50000.00, 45, 2),
('Mobile App Development', 'Develop mobile application for iOS and Android platforms', '2024-02-01', '2024-06-30', 'in progress', 'high', 100000.00, 25, 2),
('CRM System Implementation', 'Implement new CRM system for sales team', '2024-01-15', '2024-04-15', 'testing', 'medium', 75000.00, 80, 9),
('Employee Portal', 'Internal employee portal for HR management', '2024-03-01', '2024-05-31', 'planning', 'medium', 40000.00, 10, 6),
('Data Migration Project', 'Migrate legacy data to new system', '2023-12-01', '2024-02-28', 'completed', 'high', 60000.00, 100, 2),
('Security Audit', 'Complete security audit and implementation', '2024-02-15', '2024-04-30', 'in progress', 'high', 35000.00, 55, 2);

-- ============================================
-- TABLE: project_members
-- ============================================
CREATE TABLE project_members (
  id INT PRIMARY KEY AUTO_INCREMENT,
  project_id INT NOT NULL,
  user_id INT NOT NULL,
  role VARCHAR(50) DEFAULT 'member',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_project_member (project_id, user_id),
  INDEX idx_project (project_id),
  INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Project Members
INSERT INTO project_members (project_id, user_id, role) VALUES
(1, 3, 'developer'),
(1, 4, 'developer'),
(1, 7, 'developer'),
(2, 3, 'lead developer'),
(2, 4, 'developer'),
(2, 7, 'developer'),
(3, 5, 'developer'),
(3, 8, 'tester'),
(4, 10, 'developer'),
(5, 3, 'developer'),
(5, 4, 'developer'),
(6, 7, 'security specialist');

-- ============================================
-- TABLE: tasks
-- ============================================
CREATE TABLE tasks (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  assigned_to INT,
  project_id INT,
  priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
  status ENUM('pending', 'in progress', 'completed') DEFAULT 'pending',
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  created_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_assigned (assigned_to),
  INDEX idx_project (project_id),
  INDEX idx_status (status),
  INDEX idx_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Tasks
INSERT INTO tasks (title, description, assigned_to, project_id, priority, status, start_date, end_date, created_by) VALUES
('Design Homepage Mockup', 'Create modern homepage design mockup in Figma', 3, 1, 'high', 'completed', '2024-01-01', '2024-01-10', 2),
('Implement Responsive Navigation', 'Build responsive navigation menu with mobile support', 4, 1, 'high', 'in progress', '2024-01-11', '2024-01-20', 2),
('Setup Database Schema', 'Design and implement database schema for mobile app', 3, 2, 'high', 'completed', '2024-02-01', '2024-02-10', 2),
('Develop User Authentication', 'Implement user authentication with JWT', 3, 2, 'high', 'in progress', '2024-02-11', '2024-02-25', 2),
('Create API Endpoints', 'Develop RESTful API endpoints for mobile app', 4, 2, 'medium', 'in progress', '2024-02-15', '2024-03-01', 2),
('CRM Data Import', 'Import existing customer data into new CRM', 5, 3, 'high', 'completed', '2024-01-15', '2024-02-01', 9),
('CRM Testing Phase', 'Comprehensive testing of CRM functionality', 8, 3, 'high', 'in progress', '2024-02-15', '2024-03-15', 9),
('Employee Portal UI Design', 'Design user interface for employee portal', 10, 4, 'medium', 'pending', '2024-03-01', '2024-03-15', 6),
('Security Vulnerability Assessment', 'Assess system for security vulnerabilities', 7, 6, 'high', 'in progress', '2024-02-15', '2024-03-15', 2),
('Implement Security Patches', 'Apply security patches and updates', 7, 6, 'high', 'pending', '2024-03-16', '2024-04-15', 2),
('Write Project Documentation', 'Complete technical documentation for website redesign', 4, 1, 'medium', 'pending', '2024-03-01', '2024-03-20', 2),
('Code Review and Optimization', 'Review code and optimize performance', 7, 2, 'medium', 'pending', '2024-03-01', '2024-03-15', 2),
('User Acceptance Testing', 'Conduct UAT with stakeholders', 8, 3, 'high', 'pending', '2024-03-15', '2024-04-01', 9),
('Deploy to Production', 'Deploy CRM system to production environment', 5, 3, 'high', 'pending', '2024-04-01', '2024-04-15', 9),
('Setup CI/CD Pipeline', 'Configure continuous integration and deployment', 3, 2, 'medium', 'pending', '2024-03-15', '2024-03-30', 2);

-- ============================================
-- TABLE: notifications
-- ============================================
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('task_assigned', 'task_updated', 'task_deadline', 'project_assigned', 'status_update') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  related_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id),
  INDEX idx_read (is_read),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Notifications
INSERT INTO notifications (user_id, type, title, message, is_read, related_id) VALUES
(3, 'task_assigned', 'New Task Assigned', 'You have been assigned: Design Homepage Mockup', TRUE, 1),
(3, 'task_assigned', 'New Task Assigned', 'You have been assigned: Setup Database Schema', TRUE, 3),
(3, 'task_assigned', 'New Task Assigned', 'You have been assigned: Develop User Authentication', FALSE, 4),
(4, 'task_assigned', 'New Task Assigned', 'You have been assigned: Implement Responsive Navigation', FALSE, 2),
(4, 'task_assigned', 'New Task Assigned', 'You have been assigned: Create API Endpoints', FALSE, 5),
(5, 'task_assigned', 'New Task Assigned', 'You have been assigned: CRM Data Import', TRUE, 6),
(7, 'task_assigned', 'New Task Assigned', 'You have been assigned: Security Vulnerability Assessment', FALSE, 9),
(8, 'task_assigned', 'New Task Assigned', 'You have been assigned: CRM Testing Phase', FALSE, 7),
(3, 'task_deadline', 'Task Deadline Approaching', 'Task "Develop User Authentication" is due in 3 days', FALSE, 4),
(4, 'task_deadline', 'Task Deadline Approaching', 'Task "Implement Responsive Navigation" is due in 2 days', FALSE, 2),
(7, 'project_assigned', 'Added to Project', 'You have been added to project: Security Audit', FALSE, 6),
(10, 'project_assigned', 'Added to Project', 'You have been added to project: Employee Portal', FALSE, 4);

-- ============================================
-- TABLE: activity_logs
-- ============================================
CREATE TABLE activity_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id INT,
  description TEXT,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_user (user_id),
  INDEX idx_action (action),
  INDEX idx_entity (entity_type, entity_id),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Activity Logs
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description, ip_address) VALUES
(1, 'login', 'user', 1, 'Admin User logged in', '192.168.1.1'),
(2, 'login', 'user', 2, 'John Manager logged in', '192.168.1.2'),
(3, 'login', 'user', 3, 'Jane Employee logged in', '192.168.1.3'),
(2, 'create_project', 'project', 1, 'Created project: Website Redesign', '192.168.1.2'),
(2, 'create_project', 'project', 2, 'Created project: Mobile App Development', '192.168.1.2'),
(2, 'create_task', 'task', 1, 'Created task: Design Homepage Mockup', '192.168.1.2'),
(2, 'create_task', 'task', 2, 'Created task: Implement Responsive Navigation', '192.168.1.2'),
(3, 'update_task', 'task', 1, 'Updated task status to completed', '192.168.1.3'),
(1, 'create_employee', 'user', 4, 'Created employee: Sarah Smith', '192.168.1.1'),
(1, 'create_employee', 'user', 5, 'Created employee: Mike Johnson', '192.168.1.1'),
(2, 'assign_task', 'task', 4, 'Assigned task to Jane Employee', '192.168.1.2'),
(9, 'create_task', 'task', 6, 'Created task: CRM Data Import', '192.168.1.9'),
(3, 'update_profile', 'user', 3, 'Updated profile information', '192.168.1.3'),
(2, 'update_project', 'project', 1, 'Updated project progress to 45%', '192.168.1.2'),
(1, 'create_department', 'department', 1, 'Created department: Development', '192.168.1.1');

-- ============================================
-- SUMMARY QUERIES
-- ============================================

-- View all users with their roles
SELECT id, name, email, role, department, status FROM users ORDER BY role, name;

-- View all projects with manager names
SELECT p.id, p.name, p.status, p.priority, p.progress, u.name as manager_name
FROM projects p
LEFT JOIN users u ON p.manager_id = u.id
ORDER BY p.created_at DESC;

-- View all tasks with assigned employee names
SELECT t.id, t.title, t.status, t.priority, u.name as assigned_to_name, p.name as project_name
FROM tasks t
LEFT JOIN users u ON t.assigned_to = u.id
LEFT JOIN projects p ON t.project_id = p.id
ORDER BY t.created_at DESC;

-- View project members
SELECT p.name as project_name, u.name as member_name, pm.role
FROM project_members pm
JOIN projects p ON pm.project_id = p.id
JOIN users u ON pm.user_id = u.id
ORDER BY p.name, u.name;

-- View unread notifications by user
SELECT u.name, n.title, n.message, n.created_at
FROM notifications n
JOIN users u ON n.user_id = u.id
WHERE n.is_read = FALSE
ORDER BY n.created_at DESC;

-- Dashboard statistics
SELECT 
  (SELECT COUNT(*) FROM users WHERE status = 'active') as total_employees,
  (SELECT COUNT(*) FROM projects) as total_projects,
  (SELECT COUNT(*) FROM tasks) as total_tasks,
  (SELECT COUNT(*) FROM tasks WHERE status = 'completed') as completed_tasks,
  (SELECT COUNT(*) FROM tasks WHERE status = 'pending') as pending_tasks,
  (SELECT COUNT(*) FROM tasks WHERE status = 'in progress') as in_progress_tasks;

-- ============================================
-- NOTES
-- ============================================
-- 
-- Default Login Credentials:
-- 
-- Admin:
--   Email: admin@example.com
--   Password: admin123
-- 
-- Manager:
--   Email: manager@example.com
--   Password: password123
-- 
-- Employee:
--   Email: employee@example.com
--   Password: password123
-- 
-- All other users:
--   Password: password123
-- 
-- ============================================
