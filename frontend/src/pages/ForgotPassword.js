import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import Alert from '../components/Alert';
import { authService } from '../services/authService';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      // Call forgot password API
      await authService.forgotPassword(email);
      setSuccess('Password reset link has been sent to your email. Please check your inbox.');
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-light min-vh-100 d-flex align-items-center">
      <Container>
        <Row className="justify-content-center">
          <Col md={6} lg={5}>
            <Card className="shadow-lg border-0">
              <Card.Body className="p-5">
                <div className="text-center mb-4">
                  <div 
                    className="rounded-circle bg-warning d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: '80px', height: '80px' }}
                  >
                    <i className="bi bi-key text-white" style={{ fontSize: '2.5rem' }}></i>
                  </div>
                  <h2 className="mt-3">Forgot Password?</h2>
                  <p className="text-muted">
                    Enter your email address and we'll send you a link to reset your password.
                  </p>
                </div>

                <Alert variant="danger" message={error} onClose={() => setError('')} />
                <Alert variant="success" message={success} onClose={() => setSuccess('')} />

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-4">
                    <Form.Label>Email Address</Form.Label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="bi bi-envelope"></i>
                      </span>
                      <Form.Control
                        type="email"
                        placeholder="Enter your registered email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <Form.Text className="text-muted">
                      We'll send a password reset link to this email address.
                    </Form.Text>
                  </Form.Group>

                  <Button
                    variant="primary"
                    type="submit"
                    className="w-100 mb-3"
                    size="lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Sending...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send me-2"></i>
                        Send Reset Link
                      </>
                    )}
                  </Button>
                </Form>

                <hr />

                <div className="text-center">
                  <p className="mb-2">
                    Remember your password?{' '}
                    <Link to="/employee-login" className="text-primary fw-semibold">
                      Back to Login
                    </Link>
                  </p>
                  <div className="d-flex gap-2 justify-content-center">
                    <Link to="/admin-login" className="btn btn-outline-danger btn-sm">
                      Admin Login
                    </Link>
                    <Link to="/register" className="btn btn-outline-success btn-sm">
                      Register
                    </Link>
                  </div>
                </div>

                <div className="text-center mt-3">
                  <Link to="/home" className="text-muted small text-decoration-none">
                    <i className="bi bi-arrow-left me-1"></i>Back to Home
                  </Link>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default ForgotPassword;
