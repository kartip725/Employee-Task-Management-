import React, { useState, useEffect } from 'react';
import { Container, Card, ListGroup, Badge, Button } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import Alert from '../components/Alert';
import { notificationService } from '../services/notificationService';
import { useAuth } from '../context/AuthContext';

const Notifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.getAllNotifications();
      setNotifications(data);
    } catch (error) {
      showAlert('Failed to fetch notifications', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch (error) {
      showAlert('Failed to mark as read', 'danger');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      try {
        await notificationService.deleteNotification(id);
        showAlert('Notification deleted', 'success');
        fetchNotifications();
      } catch (error) {
        showAlert('Failed to delete notification', 'danger');
      }
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'task_assigned':
        return { icon: 'bi-clipboard-check', color: 'primary' };
      case 'task_deadline':
        return { icon: 'bi-clock-history', color: 'warning' };
      case 'status_update':
        return { icon: 'bi-arrow-repeat', color: 'info' };
      default:
        return { icon: 'bi-bell', color: 'secondary' };
    }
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
          <h2>Notifications</h2>
          {notifications.some(n => !n.isRead) && (
            <Button
              variant="outline-primary"
              size="sm"
              onClick={async () => {
                await notificationService.markAllAsRead();
                fetchNotifications();
              }}
            >
              Mark all as read
            </Button>
          )}
        </div>

        {alert.show && <Alert variant={alert.variant} message={alert.message} onClose={() => setAlert({ show: false })} />}

        <Card className="shadow-sm border-0">
          <Card.Body className="p-0">
            {notifications.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-bell-slash fs-1 text-muted d-block mb-3"></i>
                <p className="text-muted">No notifications</p>
              </div>
            ) : (
              <ListGroup variant="flush">
                {notifications.map((notification) => {
                  const iconData = getNotificationIcon(notification.type);
                  return (
                    <ListGroup.Item
                      key={notification.id}
                      className={`py-3 ${!notification.isRead ? 'bg-light' : ''}`}
                    >
                      <div className="d-flex">
                        <div className="me-3">
                          <i className={`bi ${iconData.icon} fs-3 text-${iconData.color}`}></i>
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h6 className="mb-1">
                                {notification.title}
                                {!notification.isRead && (
                                  <Badge bg="primary" className="ms-2">New</Badge>
                                )}
                              </h6>
                              <p className="mb-1 text-muted">{notification.message}</p>
                              <small className="text-muted">
                                {new Date(notification.createdAt).toLocaleString()}
                              </small>
                            </div>
                            <div>
                              {!notification.isRead && (
                                <Button
                                  variant="link"
                                  size="sm"
                                  className="text-decoration-none me-2"
                                  onClick={() => handleMarkAsRead(notification.id)}
                                >
                                  <i className="bi bi-check2"></i>
                                </Button>
                              )}
                              <Button
                                variant="link"
                                size="sm"
                                className="text-danger text-decoration-none"
                                onClick={() => handleDelete(notification.id)}
                              >
                                <i className="bi bi-trash"></i>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </ListGroup.Item>
                  );
                })}
              </ListGroup>
            )}
          </Card.Body>
        </Card>
      </Container>
    </DashboardLayout>
  );
};

export default Notifications;
