import React, { useState, useEffect } from 'react';
import { Dropdown, Badge } from 'react-bootstrap';
import { notificationService } from '../services/notificationService';
import { useNavigate } from 'react-router-dom';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.getUnreadNotifications();
      setNotifications(data.slice(0, 5)); // Show only 5 recent
      setUnreadCount(data.length);
    } catch (error) {
      console.error('Failed to fetch notifications');
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } catch (error) {
      console.error('Failed to mark all as read');
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'task_assigned':
        return 'bi-clipboard-check';
      case 'task_deadline':
        return 'bi-clock-history';
      case 'status_update':
        return 'bi-arrow-repeat';
      default:
        return 'bi-bell';
    }
  };

  return (
    <Dropdown align="end">
      <Dropdown.Toggle variant="link" className="position-relative text-dark p-2">
        <i className="bi bi-bell fs-5"></i>
        {unreadCount > 0 && (
          <Badge
            bg="danger"
            pill
            className="position-absolute top-0 start-100 translate-middle"
            style={{ fontSize: '0.65rem' }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu style={{ width: '350px', maxHeight: '400px', overflowY: 'auto' }}>
        <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
          <h6 className="mb-0">Notifications</h6>
          {unreadCount > 0 && (
            <button
              className="btn btn-link btn-sm text-decoration-none p-0"
              onClick={handleMarkAllAsRead}
            >
              Mark all as read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <i className="bi bi-bell-slash fs-3 d-block mb-2"></i>
            <p className="mb-0">No new notifications</p>
          </div>
        ) : (
          <>
            {notifications.map((notification) => (
              <Dropdown.Item
                key={notification.id}
                className="py-3 border-bottom"
                onClick={() => handleMarkAsRead(notification.id)}
              >
                <div className="d-flex">
                  <div className="me-3">
                    <i className={`bi ${getNotificationIcon(notification.type)} fs-4 text-primary`}></i>
                  </div>
                  <div className="flex-grow-1">
                    <p className="mb-1 fw-semibold">{notification.title}</p>
                    <p className="mb-1 small text-muted">{notification.message}</p>
                    <small className="text-muted">
                      {new Date(notification.createdAt).toLocaleString()}
                    </small>
                  </div>
                </div>
              </Dropdown.Item>
            ))}
            <Dropdown.Item
              className="text-center text-primary py-2"
              onClick={() => navigate('/notifications')}
            >
              View all notifications
            </Dropdown.Item>
          </>
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationBell;
