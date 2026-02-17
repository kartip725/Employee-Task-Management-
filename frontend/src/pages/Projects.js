import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, ProgressBar, Modal, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import Alert from '../components/Alert';
import { projectService } from '../services/projectService';
import { employeeService } from '../services/employeeService';
import { useAuth } from '../context/AuthContext';

const Projects = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, testing: 0, completed: 0, onHold: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'planning',
    priority: 'medium',
    budget: '',
    managerId: '',
    teamMembers: [],
  });
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projectsData, employeesData, statsData] = await Promise.all([
        user.role === 'admin' ? projectService.getAllProjects() : projectService.getProjectsByManager(user.id),
        employeeService.getAllEmployees(),
        projectService.getProjectStats(),
      ]);
      setProjects(projectsData);
      setEmployees(employeesData);
      setStats(statsData);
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleTeamMembersChange = (e) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selected.push(parseInt(options[i].value));
      }
    }
    setFormData({ ...formData, teamMembers: selected });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const manager = employees.find(emp => emp.id === parseInt(formData.managerId));
      const projectData = {
        ...formData,
        managerName: manager?.name || '',
        budget: parseFloat(formData.budget) || 0,
      };

      if (editingProject) {
        await projectService.updateProject(editingProject.id, projectData);
        showAlert('Project updated successfully', 'success');
      } else {
        await projectService.addProject(projectData);
        showAlert('Project created successfully', 'success');
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      showAlert('Failed to save project', 'danger');
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      description: project.description,
      startDate: project.startDate,
      endDate: project.endDate,
      status: project.status,
      priority: project.priority,
      budget: project.budget,
      managerId: project.managerId,
      teamMembers: project.teamMembers || [],
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await projectService.deleteProject(id);
        showAlert('Project deleted successfully', 'success');
        fetchData();
      } catch (error) {
        showAlert('Failed to delete project', 'danger');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      status: 'planning',
      priority: 'medium',
      budget: '',
      managerId: '',
      teamMembers: [],
    });
    setEditingProject(null);
  };

  const getStatusBadge = (status) => {
    const variants = {
      planning: 'secondary',
      'in progress': 'primary',
      testing: 'info',
      completed: 'success',
      'on hold': 'warning',
      cancelled: 'danger',
    };
    return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const getPriorityBadge = (priority) => {
    const variants = {
      low: 'success',
      medium: 'warning',
      high: 'danger',
    };
    return <Badge bg={variants[priority] || 'secondary'}>{priority}</Badge>;
  };

  if (loading) {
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
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Projects</h2>
          {(user.role === 'admin' || user.role === 'manager') && (
            <Button
              variant="primary"
              onClick={() => {
                resetForm();
                setShowModal(true);
              }}
            >
              <i className="bi bi-plus-circle me-2"></i>Create Project
            </Button>
          )}
        </div>

        {alert.show && <Alert variant={alert.variant} message={alert.message} />}

        <Row className="mb-4">
          <Col md={3} className="mb-3">
            <DashboardCard
              title="Total Projects"
              value={stats.total}
              icon="bi-folder"
              color="#1976d2"
              bgColor="#e3f2fd"
            />
          </Col>
          <Col md={3} className="mb-3">
            <DashboardCard
              title="Active"
              value={stats.active}
              icon="bi-play-circle"
              color="#0288d1"
              bgColor="#e1f5fe"
            />
          </Col>
          <Col md={3} className="mb-3">
            <DashboardCard
              title="Testing"
              value={stats.testing}
              icon="bi-bug"
              color="#00acc1"
              bgColor="#e0f7fa"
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

        <Row className="mb-4">
          <Col md={3} className="mb-3">
            <DashboardCard
              title="On Hold"
              value={stats.onHold}
              icon="bi-pause-circle"
              color="#f57c00"
              bgColor="#fff3e0"
            />
          </Col>
        </Row>

        <Row>
          {projects.map((project) => (
            <Col md={6} lg={4} key={project.id} className="mb-4">
              <Card className="h-100 shadow-sm border-0">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="mb-0">{project.name}</h5>
                    <div>
                      {getStatusBadge(project.status)}
                    </div>
                  </div>
                  
                  <p className="text-muted small mb-3">{project.description}</p>
                  
                  <div className="mb-3">
                    <div className="d-flex justify-content-between mb-1">
                      <small>Progress</small>
                      <small>{project.progress}%</small>
                    </div>
                    <ProgressBar now={project.progress} variant="success" />
                  </div>

                  <div className="mb-2">
                    <small className="text-muted">
                      <i className="bi bi-calendar me-1"></i>
                      {new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()}
                    </small>
                  </div>

                  <div className="mb-2">
                    <small className="text-muted">
                      <i className="bi bi-person me-1"></i>
                      Manager: {project.managerName}
                    </small>
                  </div>

                  <div className="mb-3">
                    <small className="text-muted">
                      <i className="bi bi-people me-1"></i>
                      Team: {project.teamMembers?.length || 0} members
                    </small>
                  </div>

                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      {getPriorityBadge(project.priority)}
                      <span className="ms-2 text-muted small">
                        ${project.budget?.toLocaleString()}
                      </span>
                    </div>
                    {(user.role === 'admin' || project.managerId === user.id) && (
                      <div>
                        <Button
                          variant="outline-primary"
                          size="sm"
                          className="me-2"
                          onClick={() => handleEdit(project)}
                        >
                          <i className="bi bi-pencil"></i>
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(project.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </div>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {projects.length === 0 && (
          <Card className="text-center py-5">
            <Card.Body>
              <i className="bi bi-folder-x fs-1 text-muted d-block mb-3"></i>
              <p className="text-muted">No projects found</p>
              {(user.role === 'admin' || user.role === 'manager') && (
                <Button variant="primary" onClick={() => setShowModal(true)}>
                  Create Your First Project
                </Button>
              )}
            </Card.Body>
          </Card>
        )}

        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title>{editingProject ? 'Edit Project' : 'Create New Project'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Project Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Description *</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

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

              <Row>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Status</Form.Label>
                    <Form.Select name="status" value={formData.status} onChange={handleChange}>
                      <option value="planning">Planning</option>
                      <option value="in progress">In Progress</option>
                      <option value="testing">Testing</option>
                      <option value="completed">Completed</option>
                      <option value="on hold">On Hold</option>
                      <option value="cancelled">Cancelled</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Priority</Form.Label>
                    <Form.Select name="priority" value={formData.priority} onChange={handleChange}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label>Budget ($)</Form.Label>
                    <Form.Control
                      type="number"
                      name="budget"
                      value={formData.budget}
                      onChange={handleChange}
                      min="0"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Project Manager *</Form.Label>
                <Form.Select
                  name="managerId"
                  value={formData.managerId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Manager</option>
                  {employees.filter(emp => emp.role === 'manager' || emp.role === 'admin').map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Team Members</Form.Label>
                <Form.Select
                  multiple
                  name="teamMembers"
                  value={formData.teamMembers}
                  onChange={handleTeamMembersChange}
                  size={5}
                >
                  {employees.filter(emp => emp.role === 'employee').map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </Form.Select>
                <Form.Text className="text-muted">
                  Hold Ctrl (Cmd on Mac) to select multiple members
                </Form.Text>
              </Form.Group>

              <div className="d-flex gap-2">
                <Button variant="primary" type="submit">
                  {editingProject ? 'Update Project' : 'Create Project'}
                </Button>
                <Button variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
              </div>
            </Form>
          </Modal.Body>
        </Modal>
      </Container>
    </DashboardLayout>
  );
};

export default Projects;
