import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import Navbar from '../components/Navbar';

const LandingPage = () => {
  return (
    <>
      <Navbar />
      <div className="bg-primary text-white py-5">
        <Container>
          <Row className="align-items-center">
            <Col md={6}>
              <h1 className="display-4 fw-bold mb-4">Employee Task Management System</h1>
              <p className="lead mb-4">
                Streamline your workflow, manage tasks efficiently, and boost team productivity
                with our comprehensive task management solution.
              </p>
              <div>
                <Button as={Link} to="/employee-login" variant="light" size="lg" className="me-3">
                  <i className="bi bi-person me-2"></i>Employee Login
                </Button>
                <Button as={Link} to="/admin-login" variant="danger" size="lg" className="me-3">
                  <i className="bi bi-shield-lock me-2"></i>Admin Login
                </Button>
                <Button as={Link} to="/about" variant="outline-light" size="lg">
                  Learn More
                </Button>
              </div>
            </Col>
            <Col md={6} className="text-center">
              <i className="bi bi-clipboard-check" style={{ fontSize: '200px' }}></i>
            </Col>
          </Row>
        </Container>
      </div>

      <Container className="py-5">
        <h2 className="text-center mb-5">Key Features</h2>
        <Row>
          <Col md={4} className="mb-4">
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="text-center">
                <i className="bi bi-people-fill text-primary" style={{ fontSize: '3rem' }}></i>
                <h4 className="mt-3">Team Management</h4>
                <p>Manage employees, assign roles, and track team performance efficiently.</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-4">
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="text-center">
                <i className="bi bi-list-check text-success" style={{ fontSize: '3rem' }}></i>
                <h4 className="mt-3">Task Tracking</h4>
                <p>Create, assign, and monitor tasks with priority levels and deadlines.</p>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4} className="mb-4">
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="text-center">
                <i className="bi bi-graph-up text-info" style={{ fontSize: '3rem' }}></i>
                <h4 className="mt-3">Progress Monitoring</h4>
                <p>Real-time dashboards and analytics to track project progress.</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default LandingPage;
