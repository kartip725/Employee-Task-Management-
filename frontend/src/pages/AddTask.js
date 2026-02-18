import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import Alert from '../components/Alert';
import { taskService } from '../services/taskService';
import { employeeService } from '../services/employeeService';
import { useAuth } from '../context/AuthContext';

const AddTask = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'medium',
    startDate: '',
    endDate: '',
    status: 'pending',
  });
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await employeeService.getAllEmployees();
      const data = response.data || response;
      setEmployees(Array.isArray(data) ? data.filter(emp => emp.role === 'employee') : []);
    } catch (error) {
      console.error('Error fetching employees:', error);
      showAlert('Failed to fetch employees', 'danger');
    }
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.description || !formData.assignedTo || !formData.startDate || !formData.endDate) {
      showAlert('Please fill in all required fields', 'danger');
      return;
    }

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      showAlert('End date must be after start date', 'danger');
      return;
    }

    setLoading(true);
    try {
      // Transform data to match backend API
      const taskData = {
        title: formData.title,
        description: formData.description,
        assigned_to: parseInt(formData.assignedTo),
        priority: formData.priority,
        due_date: formData.endDate,
        status: formData.status
      };
      
      await taskService.addTask(taskData);
      showAlert('Task added successfully', 'success');
      setTimeout(() => {
        navigate(user.role === 'admin' ? '/admin-dashboard' : '/manager-dashboard');
      }, 1500);
    } catch (error) {
      console.error('Error adding task:', error);
      showAlert(error.response?.data?.message || 'Failed to add task', 'danger');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role={user.role}>
      <Container>
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="shadow-sm border-0">
              <Card.Body className="p-4">
                <h3 className="mb-4">
                  <i className="bi bi-plus-circle me-2"></i>Add New Task
                </h3>

                {alert.show && <Alert variant={alert.variant} message={alert.message} onClose={() => setAlert({ show: false })} />}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Task Title *</Form.Label>
                    <Form.Control
                      type="text"
                      name="title"
                      placeholder="Enter task title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Description *</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      name="description"
                      placeholder="Enter task description"
                      value={formData.description}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Assign To *</Form.Label>
                        <Form.Select
                          name="assignedTo"
                          value={formData.assignedTo}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Employee</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>
                              {emp.name} - {emp.department || 'N/A'}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Priority *</Form.Label>
                        <Form.Select
                          name="priority"
                          value={formData.priority}
                          onChange={handleChange}
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Start Date *</Form.Label>
                        <Form.Control
                          type="date"
                          name="startDate"
                          value={formData.startDate}
                          onChange={handleChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>End Date *</Form.Label>
                        <Form.Control
                          type="date"
                          name="endDate"
                          value={formData.endDate}
                          onChange={handleChange}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <div className="d-flex gap-2">
                    <Button variant="primary" type="submit" disabled={loading}>
                      {loading ? 'Adding Task...' : 'Add Task'}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => navigate(user.role === 'admin' ? '/admin-dashboard' : '/manager-dashboard')}
                    >
                      Cancel
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </DashboardLayout>
  );
};

export default AddTask;
