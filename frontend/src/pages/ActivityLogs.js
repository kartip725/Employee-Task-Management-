import React, { useState, useEffect } from 'react';
import { Container, Card, Table, Form, InputGroup, Badge } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import Alert from '../components/Alert';
import { activityLogService } from '../services/activityLogService';
import { useAuth } from '../context/AuthContext';

const ActivityLogs = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const data = await activityLogService.getAllLogs();
      setLogs(data);
    } catch (error) {
      showAlert('Failed to fetch activity logs', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  const getActivityBadge = (type) => {
    const variants = {
      login: 'primary',
      logout: 'secondary',
      task_created: 'success',
      task_updated: 'info',
      task_deleted: 'danger',
      employee_added: 'success',
      employee_updated: 'warning',
    };
    return <Badge bg={variants[type] || 'secondary'}>{type.replace('_', ' ')}</Badge>;
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.action?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || log.type === filterType;
    return matchesSearch && matchesType;
  });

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
        <h2 className="mb-4">Activity Logs</h2>

        {alert.show && <Alert variant={alert.variant} message={alert.message} />}

        <Card className="shadow-sm border-0">
          <Card.Body>
            <div className="row mb-3">
              <div className="col-md-6">
                <InputGroup>
                  <InputGroup.Text><i className="bi bi-search"></i></InputGroup.Text>
                  <Form.Control
                    placeholder="Search activities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </InputGroup>
              </div>
              <div className="col-md-6">
                <Form.Select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                  <option value="all">All Activities</option>
                  <option value="login">Login</option>
                  <option value="logout">Logout</option>
                  <option value="task_created">Task Created</option>
                  <option value="task_updated">Task Updated</option>
                  <option value="task_deleted">Task Deleted</option>
                  <option value="employee_added">Employee Added</option>
                  <option value="employee_updated">Employee Updated</option>
                </Form.Select>
              </div>
            </div>

            <Table responsive striped hover>
              <thead className="table-primary">
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Activity Type</th>
                  <th>Action</th>
                  <th>IP Address</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log, index) => (
                    <tr key={log.id}>
                      <td>{index + 1}</td>
                      <td>{log.userName}</td>
                      <td>{getActivityBadge(log.type)}</td>
                      <td>{log.action}</td>
                      <td>{log.ipAddress || 'N/A'}</td>
                      <td>{new Date(log.createdAt).toLocaleString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center">No activity logs found</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Container>
    </DashboardLayout>
  );
};

export default ActivityLogs;
