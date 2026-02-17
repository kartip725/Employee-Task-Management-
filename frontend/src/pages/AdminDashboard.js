import React, { useState, useEffect } from 'react';
import { Row, Col, Button, Modal, Form } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import TaskTable from '../components/TaskTable';
import Alert from '../components/Alert';
import { taskService } from '../services/taskService';
import { employeeService } from '../services/employeeService';

const AdminDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    department: '',
    role: 'employee',
  });
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksData, employeesData] = await Promise.all([
        taskService.getAllTasks(),
        employeeService.getAllEmployees(),
      ]);

      setTasks(tasksData);
      setEmployees(employeesData);

      const completed = tasksData.filter(t => t.status.toLowerCase() === 'completed').length;
      const pending = tasksData.filter(t => t.status.toLowerCase() === 'pending').length;

      setStats({
        totalEmployees: employeesData.length,
        totalTasks: tasksData.length,
        completedTasks: completed,
        pendingTasks: pending,
      });
    } catch (error) {
      showAlert('Failed to fetch data', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    try {
      await employeeService.addEmployee(newEmployee);
      showAlert('Employee added successfully', 'success');
      setShowEmployeeModal(false);
      setNewEmployee({ name: '', email: '', password: '', phone: '', department: '', role: 'employee' });
      fetchData();
    } catch (error) {
      showAlert('Failed to add employee', 'danger');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.deleteTask(taskId);
        showAlert('Task deleted successfully', 'success');
        fetchData();
      } catch (error) {
        showAlert('Failed to delete task', 'danger');
      }
    }
  };

  if (loading) {
    return (
      <DashboardLayout role="admin">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <h2 className="mb-4">Admin Dashboard</h2>
      
      {alert.show && <Alert variant={alert.variant} message={alert.message} onClose={() => setAlert({ show: false })} />}

      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <DashboardCard
            title="Total Employees"
            value={stats.totalEmployees}
            icon="bi-people"
            color="#1976d2"
            bgColor="#e3f2fd"
          />
        </Col>
        <Col md={3} className="mb-3">
          <DashboardCard
            title="Total Tasks"
            value={stats.totalTasks}
            icon="bi-list-task"
            color="#7b1fa2"
            bgColor="#f3e5f5"
          />
        </Col>
        <Col md={3} className="mb-3">
          <DashboardCard
            title="Completed Tasks"
            value={stats.completedTasks}
            icon="bi-check-circle"
            color="#388e3c"
            bgColor="#e8f5e9"
          />
        </Col>
        <Col md={3} className="mb-3">
          <DashboardCard
            title="Pending Tasks"
            value={stats.pendingTasks}
            icon="bi-clock"
            color="#f57c00"
            bgColor="#fff3e0"
          />
        </Col>
      </Row>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>All Tasks</h4>
        <div>
          <Button variant="success" className="me-2" onClick={() => setShowEmployeeModal(true)}>
            <i className="bi bi-person-plus me-2"></i>Add Employee
          </Button>
          <Button variant="primary" href="/add-task">
            <i className="bi bi-plus-circle me-2"></i>Add Task
          </Button>
        </div>
      </div>

      <TaskTable tasks={tasks} onDelete={handleDeleteTask} />

      <Modal show={showEmployeeModal} onHide={() => setShowEmployeeModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Employee</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddEmployee}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                value={newEmployee.name}
                onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={newEmployee.email}
                onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                value={newEmployee.password}
                onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="tel"
                value={newEmployee.phone}
                onChange={(e) => setNewEmployee({ ...newEmployee, phone: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Department</Form.Label>
              <Form.Control
                type="text"
                value={newEmployee.department}
                onChange={(e) => setNewEmployee({ ...newEmployee, department: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select
                value={newEmployee.role}
                onChange={(e) => setNewEmployee({ ...newEmployee, role: e.target.value })}
              >
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
              </Form.Select>
            </Form.Group>
            <Button variant="primary" type="submit" className="w-100">
              Add Employee
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminDashboard;
