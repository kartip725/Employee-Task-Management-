import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import Navbar from '../components/Navbar';

const About = () => {
  return (
    <>
      <Navbar />
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col lg={10}>
            <h1 className="text-center mb-5">About Employee Task Management System</h1>
            
            <Card className="shadow-sm border-0 mb-4">
              <Card.Body className="p-4">
                <h3 className="mb-3">Our Mission</h3>
                <p className="lead">
                  To provide organizations with a powerful, intuitive task management solution
                  that enhances productivity, improves collaboration, and streamlines workflow
                  management across teams.
                </p>
              </Card.Body>
            </Card>

            <Row>
              <Col md={6} className="mb-4">
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body>
                    <h4><i className="bi bi-check-circle text-success me-2"></i>Easy to Use</h4>
                    <p>Intuitive interface designed for users of all technical levels.</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6} className="mb-4">
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body>
                    <h4><i className="bi bi-shield-check text-primary me-2"></i>Secure</h4>
                    <p>Role-based access control ensures data security and privacy.</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6} className="mb-4">
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body>
                    <h4><i className="bi bi-graph-up text-info me-2"></i>Analytics</h4>
                    <p>Real-time dashboards and reports for better decision making.</p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6} className="mb-4">
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body>
                    <h4><i className="bi bi-phone text-warning me-2"></i>Responsive</h4>
                    <p>Access your tasks from any device, anywhere, anytime.</p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default About;
