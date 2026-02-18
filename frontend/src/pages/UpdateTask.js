import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import Alert from '../components/Alert';
import { taskService } from '../services/taskService';
import { employeeService } from '../services/employeeService';
import { useAuth } from '../context/AuthContext';

const UpdateTask = () => {
  const { id } = useParams();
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
  const [fetchingTask, setFetchingTask] = useState(true);

  useEffect(() => {
    fetchTask();
    if (user.role !== 'employee') {
      fetchEmployees();
    }
  }, [id]);

  const fetchTask = async () => {
    try {
      const data = await taskService.getTaskById(id);
      setFormData({
        title: data.title,
        description: data.description,
        assignedTo: data.assigned_to || data.assignedTo,
        priority: data.priority,
        startDate: data.start_date ? data.start_date.split('T')[0] : (data.startDate ? data.startDate.split('T')[0] : ''),
        endDate: data.due_date ? data.due_date.split('T')[0] : (data.endDate ? data.endDate.split('T')[0] : ''),
        status: data.status,
      });
    } catch (error) {
      showAlert('Failed to fetch task details', 'danger');
    } finally {
      setFetchingTask(false);
    }
  };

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
      
      await taskService.updateTask(id, taskData);
      showAlert('Task updated successfully', 'success');
      setTimeout(() => {
        if (user.role === 'admin') navigate('/admin-dashboard');
        else if (user.role === 'manager') navigate('/manager-dashboard');
        else navigate('/employee-dashboard');
      }, 1500);
    } catch (error) {
      console.error('Error updating task:', error);
      showAlert(error.response?.data?.message || 'Failed to update task', 'danger');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingTask) {
    return (
      <DashboardLayout role={user.role}>
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={user.role}>
      <Container>
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="shadow-sm border-0">
              <Card.Body className="p-4">
                <h3 className="mb-4">
                  <i className="bi bi-pencil me-2"></i>Update Task
                </h3>

                {alert.show && <Alert variant={alert.variant} message={alert.message} onClose={() => setAlert({ show: false })} />}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Task Title</Form.Label>
                    <Form.Control
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      disabled={user.role === 'employee'}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      disabled={user.role === 'employee'}
                      required
                    />
                  </Form.Group>

                  <Row>
                    {user.role !== 'employee' && (
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Assign To</Form.Label>
                          <Form.Select
                            name="assignedTo"
                            value={formData.assignedTo}
                            onChange={handleChange}
                            required
                          >
                            <option value="">Select Employee</option>
                            {employees.map(emp => (
                              <option key={emp.id} value={emp.id}>
                                {emp.name}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    )}
                    <Col md={user.role === 'employee' ? 12 : 6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Priority</Form.Label>
                        <Form.Select
                          name="priority"
                          value={formData.priority}
                          onChange={handleChange}
                          disabled={user.role === 'employee'}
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
                        <Form.Label>Start Date</Form.Label>
                        <Form.Control
                          type="date"
                          name="startDate"
                          value={formData.startDate}
                          onChange={handleChange}
                          disabled={user.role === 'employee'}
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>End Date</Form.Label>
                        <Form.Control
                          type="date"
                          name="endDate"
                          value={formData.endDate}
                          onChange={handleChange}
                          disabled={user.role === 'employee'}
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <Form.Select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                    >
                      <option value="pending">Pending</option>
                      <option value="in progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </Form.Select>
                  </Form.Group>

                  <div className="d-flex gap-2">
                    <Button variant="primary" type="submit" disabled={loading}>
                      {loading ? 'Updating...' : 'Update Task'}
                    </Button>
                    <Button variant="secondary" onClick={() => navigate(-1)}>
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

export default UpdateTask;
