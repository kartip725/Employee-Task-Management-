import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table, Modal } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import Alert from '../components/Alert';
import { departmentService } from '../services/departmentService';
import { useAuth } from '../context/AuthContext';

const Settings = () => {
  const { user } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deptForm, setDeptForm] = useState({ name: '', description: '' });
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const data = await departmentService.getAllDepartments();
      setDepartments(data);
    } catch (error) {
      showAlert('Failed to fetch departments', 'danger');
    }
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  const handleDeptSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingDept) {
        await departmentService.updateDepartment(editingDept.id, deptForm);
        showAlert('Department updated successfully', 'success');
      } else {
        await departmentService.addDepartment(deptForm);
        showAlert('Department added successfully', 'success');
      }
      setShowDeptModal(false);
      setDeptForm({ name: '', description: '' });
      setEditingDept(null);
      fetchDepartments();
    } catch (error) {
      showAlert('Failed to save department', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDept = async (id) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await departmentService.deleteDepartment(id);
        showAlert('Department deleted successfully', 'success');
        fetchDepartments();
      } catch (error) {
        showAlert('Failed to delete department', 'danger');
      }
    }
  };

  const handleEditDept = (dept) => {
    setEditingDept(dept);
    setDeptForm({ name: dept.name, description: dept.description });
    setShowDeptModal(true);
  };

  return (
    <DashboardLayout role={user.role}>
      <Container>
        <h2 className="mb-4">Settings</h2>

        {alert.show && <Alert variant={alert.variant} message={alert.message} />}

        <Row>
          <Col lg={6}>
            <Card className="shadow-sm border-0 mb-4">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5>Department Management</h5>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setEditingDept(null);
                      setDeptForm({ name: '', description: '' });
                      setShowDeptModal(true);
                    }}
                  >
                    <i className="bi bi-plus-circle me-1"></i>Add Department
                  </Button>
                </div>

                <Table responsive striped hover>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {departments.map((dept, index) => (
                      <tr key={dept.id}>
                        <td>{index + 1}</td>
                        <td>{dept.name}</td>
                        <td>{dept.description}</td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="me-2"
                            onClick={() => handleEditDept(dept)}
                          >
                            <i className="bi bi-pencil"></i>
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeleteDept(dept.id)}
                          >
                            <i className="bi bi-trash"></i>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={6}>
            <Card className="shadow-sm border-0 mb-4">
              <Card.Body>
                <h5 className="mb-3">System Configuration</h5>
                <Form>
                  <Form.Group className="mb-3">
                    <Form.Label>System Name</Form.Label>
                    <Form.Control type="text" defaultValue="Employee Task Management" />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Notification Email</Form.Label>
                    <Form.Control type="email" defaultValue="admin@taskmanagement.com" />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Label>Task Deadline Reminder (days before)</Form.Label>
                    <Form.Control type="number" defaultValue="3" />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="checkbox"
                      label="Enable email notifications"
                      defaultChecked
                    />
                  </Form.Group>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="checkbox"
                      label="Enable activity logging"
                      defaultChecked
                    />
                  </Form.Group>
                  <Button variant="primary">Save Settings</Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Modal show={showDeptModal} onHide={() => setShowDeptModal(false)}>
          <Modal.Header closeButton>
            <Modal.Title>{editingDept ? 'Edit Department' : 'Add Department'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form onSubmit={handleDeptSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Department Name</Form.Label>
                <Form.Control
                  type="text"
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                />
              </Form.Group>
              <div className="d-flex gap-2">
                <Button variant="primary" type="submit" disabled={loading}>
                  {loading ? 'Saving...' : 'Save'}
                </Button>
                <Button variant="secondary" onClick={() => setShowDeptModal(false)}>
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

export default Settings;
