import React, { useState, useEffect } from 'react';
import { Row, Col, Button, Modal, Form } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import TaskTable from '../components/TaskTable';
import Alert from '../components/Alert';
import { taskService } from '../services/taskService';
import { useAuth } from '../context/AuthContext';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const data = await taskService.getTasksByEmployee(user.id);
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

  const handleUpdateStatus = async () => {
    try {
      await taskService.updateTaskStatus(selectedTask.id, newStatus);
      showAlert('Task status updated successfully', 'success');
      setShowStatusModal(false);
      fetchTasks();
    } catch (error) {
      showAlert('Failed to update task status', 'danger');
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
      <DashboardLayout role="employee">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="employee">
      <h2 className="mb-4">My Dashboard</h2>
      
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

      <h4 className="mb-3">My Tasks</h4>
      <TaskTable 
        tasks={tasks} 
        showEmployee={false}
        showActions={false}
      />

      <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Update Task Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Select Status</Form.Label>
            <Form.Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              <option value="">Choose...</option>
              <option value="pending">Pending</option>
              <option value="in progress">In Progress</option>
              <option value="completed">Completed</option>
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowStatusModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateStatus}>
            Update Status
          </Button>
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
};

export default EmployeeDashboard;
