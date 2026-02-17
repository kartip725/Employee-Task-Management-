import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table } from 'react-bootstrap';
import DashboardLayout from '../components/DashboardLayout';
import Alert from '../components/Alert';
import { reportService } from '../services/reportService';
import { employeeService } from '../services/employeeService';
import { useAuth } from '../context/AuthContext';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const Reports = () => {
  const { user } = useAuth();
  const [reportType, setReportType] = useState('employee-performance');
  const [employees, setEmployees] = useState([]);
  const [reportData, setReportData] = useState(null);
  const [filters, setFilters] = useState({
    employeeId: '',
    startDate: '',
    endDate: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const data = await employeeService.getAllEmployees();
      setEmployees(data);
    } catch (error) {
      showAlert('Failed to fetch employees', 'danger');
    }
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      let data;
      switch (reportType) {
        case 'employee-performance':
          data = await reportService.getEmployeePerformance(
            filters.employeeId,
            filters.startDate,
            filters.endDate
          );
          break;
        case 'task-status':
          data = await reportService.getTaskStatusReport(
            filters.startDate,
            filters.endDate
          );
          break;
        case 'monthly':
          data = await reportService.getMonthlyReport(
            filters.month,
            filters.year
          );
          break;
        default:
          break;
      }
      setReportData(data);
      showAlert('Report generated successfully', 'success');
    } catch (error) {
      showAlert('Failed to generate report', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Task Management Report', 14, 15);
    
    if (reportData && reportData.tasks) {
      doc.autoTable({
        startY: 25,
        head: [['Task', 'Employee', 'Status', 'Priority', 'Start Date', 'End Date']],
        body: reportData.tasks.map(task => [
          task.title,
          task.employeeName,
          task.status,
          task.priority,
          new Date(task.startDate).toLocaleDateString(),
          new Date(task.endDate).toLocaleDateString(),
        ]),
      });
    }
    
    doc.save('report.pdf');
    showAlert('PDF exported successfully', 'success');
  };

  const exportToExcel = () => {
    if (!reportData || !reportData.tasks) return;
    
    const worksheet = XLSX.utils.json_to_sheet(
      reportData.tasks.map(task => ({
        Task: task.title,
        Employee: task.employeeName,
        Status: task.status,
        Priority: task.priority,
        'Start Date': new Date(task.startDate).toLocaleDateString(),
        'End Date': new Date(task.endDate).toLocaleDateString(),
      }))
    );
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
    XLSX.writeFile(workbook, 'report.xlsx');
    showAlert('Excel exported successfully', 'success');
  };

  return (
    <DashboardLayout role={user.role}>
      <Container>
        <h2 className="mb-4">Reports</h2>

        {alert.show && <Alert variant={alert.variant} message={alert.message} />}

        <Row>
          <Col lg={4}>
            <Card className="shadow-sm border-0 mb-4">
              <Card.Body>
                <h5 className="mb-3">Generate Report</h5>

                <Form>
                  <Form.Group className="mb-3">
                    <Form.Label>Report Type</Form.Label>
                    <Form.Select
                      value={reportType}
                      onChange={(e) => setReportType(e.target.value)}
                    >
                      <option value="employee-performance">Employee Performance</option>
                      <option value="task-status">Task Status Report</option>
                      <option value="monthly">Monthly Report</option>
                    </Form.Select>
                  </Form.Group>

                  {reportType === 'employee-performance' && (
                    <Form.Group className="mb-3">
                      <Form.Label>Select Employee</Form.Label>
                      <Form.Select
                        value={filters.employeeId}
                        onChange={(e) => setFilters({ ...filters, employeeId: e.target.value })}
                      >
                        <option value="">All Employees</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>{emp.name}</option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                  )}

                  {(reportType === 'employee-performance' || reportType === 'task-status') && (
                    <>
                      <Form.Group className="mb-3">
                        <Form.Label>Start Date</Form.Label>
                        <Form.Control
                          type="date"
                          value={filters.startDate}
                          onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                        />
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label>End Date</Form.Label>
                        <Form.Control
                          type="date"
                          value={filters.endDate}
                          onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                        />
                      </Form.Group>
                    </>
                  )}

                  {reportType === 'monthly' && (
                    <>
                      <Form.Group className="mb-3">
                        <Form.Label>Month</Form.Label>
                        <Form.Select
                          value={filters.month}
                          onChange={(e) => setFilters({ ...filters, month: e.target.value })}
                        >
                          {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={i + 1}>
                              {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                      <Form.Group className="mb-3">
                        <Form.Label>Year</Form.Label>
                        <Form.Control
                          type="number"
                          value={filters.year}
                          onChange={(e) => setFilters({ ...filters, year: e.target.value })}
                        />
                      </Form.Group>
                    </>
                  )}

                  <Button
                    variant="primary"
                    className="w-100"
                    onClick={handleGenerateReport}
                    disabled={loading}
                  >
                    {loading ? 'Generating...' : 'Generate Report'}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={8}>
            {reportData ? (
              <Card className="shadow-sm border-0">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5>Report Results</h5>
                    <div>
                      <Button variant="outline-danger" size="sm" className="me-2" onClick={exportToPDF}>
                        <i className="bi bi-file-pdf me-1"></i>Export PDF
                      </Button>
                      <Button variant="outline-success" size="sm" onClick={exportToExcel}>
                        <i className="bi bi-file-excel me-1"></i>Export Excel
                      </Button>
                    </div>
                  </div>

                  {reportData.summary && (
                    <Row className="mb-4">
                      <Col md={3}>
                        <Card className="bg-primary text-white">
                          <Card.Body className="text-center">
                            <h3>{reportData.summary.total}</h3>
                            <p className="mb-0">Total Tasks</p>
                          </Card.Body>
                        </Card>
                      </Col>
                      <Col md={3}>
                        <Card className="bg-success text-white">
                          <Card.Body className="text-center">
                            <h3>{reportData.summary.completed}</h3>
                            <p className="mb-0">Completed</p>
                          </Card.Body>
                        </Card>
                      </Col>
                      <Col md={3}>
                        <Card className="bg-warning text-white">
                          <Card.Body className="text-center">
                            <h3>{reportData.summary.pending}</h3>
                            <p className="mb-0">Pending</p>
                          </Card.Body>
                        </Card>
                      </Col>
                      <Col md={3}>
                        <Card className="bg-info text-white">
                          <Card.Body className="text-center">
                            <h3>{reportData.summary.inProgress}</h3>
                            <p className="mb-0">In Progress</p>
                          </Card.Body>
                        </Card>
                      </Col>
                    </Row>
                  )}

                  {reportData.tasks && reportData.tasks.length > 0 && (
                    <Table responsive striped hover>
                      <thead>
                        <tr>
                          <th>Task</th>
                          <th>Employee</th>
                          <th>Status</th>
                          <th>Priority</th>
                          <th>Start Date</th>
                          <th>End Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.tasks.map((task, index) => (
                          <tr key={index}>
                            <td>{task.title}</td>
                            <td>{task.employeeName}</td>
                            <td>{task.status}</td>
                            <td>{task.priority}</td>
                            <td>{new Date(task.startDate).toLocaleDateString()}</td>
                            <td>{new Date(task.endDate).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
              </Card>
            ) : (
              <Card className="shadow-sm border-0">
                <Card.Body className="text-center py-5">
                  <i className="bi bi-file-earmark-bar-graph fs-1 text-muted d-block mb-3"></i>
                  <p className="text-muted">Select filters and generate a report to view results</p>
                </Card.Body>
              </Card>
            )}
          </Col>
        </Row>
      </Container>
    </DashboardLayout>
  );
};

export default Reports;
