import React, { useState, useEffect } from 'react';
import { Row, Col, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import TaskTable from '../components/TaskTable';
import Alert from '../components/Alert';
import { taskService } from '../services/taskService';

const ManagerDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const data = await taskService.getAllTasks();
      setTasks(data);
    } catch (error) {
      showAlert('Failed to fetch tasks', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(taskId);
        showAlert('Task deleted successfully', 'success');
        fetchTasks();
      } catch (error) {
        showAlert('Failed to delete task', 'danger');
      }
    }
  };

  const stats = {
    totalTasks: tasks.length,
    pending: tasks.filter(t => t.status.toLowerCase() === 'pending').length,
    inProgress: tasks.filter(t => t.status.toLowerCase() === 'in progress').length,
    completed: tasks.filter(t => t.status.toLowerCase() === 'completed').length,
  };

  if (loading) {
    return (
      <DashboardLayout role="manager">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="manager">
      <h2 className="mb-4">Manager Dashboard</h2>
      
      {alert.show && <Alert variant={alert.variant} message={alert.message} onClose={() => setAlert({ show: false })} />}

      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <DashboardCard
            title="Total Tasks"
            value={stats.totalTasks}
            icon="bi-list-task"
            color="#1976d2"
            bgColor="#e3f2fd"
          />
        </Col>
        <Col md={3} className="mb-3">
          <DashboardCard
            title="Pending"
            value={stats.pending}
            icon="bi-clock"
            color="#f57c00"
            bgColor="#fff3e0"
          />
        </Col>
        <Col md={3} className="mb-3">
          <DashboardCard
            title="In Progress"
            value={stats.inProgress}
            icon="bi-arrow-repeat"
            color="#0288d1"
            bgColor="#e1f5fe"
          />
        </Col>
        <Col md={3} className="mb-3">
          <DashboardCard
            title="Completed"
            value={stats.completed}
            icon="bi-check-circle"
            color="#388e3c"
            bgColor="#e8f5e9"
          />
        </Col>
      </Row>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Team Tasks</h4>
        <Button variant="primary" onClick={() => navigate('/add-task')}>
          <i className="bi bi-plus-circle me-2"></i>Add Task
        </Button>
      </div>

      <TaskTable tasks={tasks} onDelete={handleDeleteTask} />
    </DashboardLayout>
  );
};

export default ManagerDashboard;
