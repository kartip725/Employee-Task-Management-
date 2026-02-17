const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private (Admin, Manager)
exports.getAllEmployees = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search = '', role = '', department = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT id, name, email, phone, department, role, status, profile_photo, created_at FROM users WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    if (department) {
      query += ' AND department = ?';
      params.push(department);
    }

    // Get total count
    const [countResult] = await pool.query(query.replace('SELECT id, name, email, phone, department, role, status, profile_photo, created_at', 'SELECT COUNT(*) as total'), params);
    const total = countResult[0].total;

    // Get paginated results
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [employees] = await pool.query(query, params);

    res.json({
      success: true,
      count: employees.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: employees
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private
exports.getEmployee = async (req, res, next) => {
  try {
    const [employees] = await pool.query(
      'SELECT id, name, email, phone, department, role, status, profile_photo, created_at, updated_at FROM users WHERE id = ?',
      [req.params.id]
    );

    if (employees.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      data: employees[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create employee
// @route   POST /api/employees
// @access  Private (Admin)
exports.createEmployee = async (req, res, next) => {
  try {
    const { name, email, password, phone, department, role } = req.body;

    // Check if email exists
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create employee
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, phone, department, role) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, phone, department, role || 'employee']
    );

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'create_employee', 'user', result.insertId, `Created employee: ${name}`]
    );

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: {
        id: result.insertId,
        name,
        email,
        role: role || 'employee'
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private (Admin, Self)
exports.updateEmployee = async (req, res, next) => {
  try {
    const { name, email, phone, department, role, status } = req.body;

    // Check if employee exists
    const [employees] = await pool.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (employees.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Build update query
    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }
    if (email) {
      updates.push('email = ?');
      params.push(email);
    }
    if (phone) {
      updates.push('phone = ?');
      params.push(phone);
    }
    if (department) {
      updates.push('department = ?');
      params.push(department);
    }
    if (role && req.user.role === 'admin') {
      updates.push('role = ?');
      params.push(role);
    }
    if (status && req.user.role === 'admin') {
      updates.push('status = ?');
      params.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    params.push(req.params.id);

    await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'update_employee', 'user', req.params.id, `Updated employee ID: ${req.params.id}`]
    );

    res.json({
      success: true,
      message: 'Employee updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (Admin)
exports.deleteEmployee = async (req, res, next) => {
  try {
    const [employees] = await pool.query('SELECT id, name FROM users WHERE id = ?', [req.params.id]);
    
    if (employees.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'delete_employee', 'user', req.params.id, `Deleted employee: ${employees[0].name}`]
    );

    res.json({
      success: true,
      message: 'Employee deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/employees/:id/password
// @access  Private (Self, Admin)
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get user
    const [users] = await pool.query('SELECT password FROM users WHERE id = ?', [req.params.id]);
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, users[0].password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update password
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.params.id]);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};
