const { pool } = require('../config/database');

// @desc    Get all departments
// @route   GET /api/departments
// @access  Private
exports.getAllDepartments = async (req, res, next) => {
  try {
    const [departments] = await pool.query(
      `SELECT d.*, u.name as manager_name,
       (SELECT COUNT(*) FROM users WHERE department = d.name) as employee_count
       FROM departments d
       LEFT JOIN users u ON d.manager_id = u.id
       ORDER BY d.name`
    );

    res.json({
      success: true,
      count: departments.length,
      data: departments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single department
// @route   GET /api/departments/:id
// @access  Private
exports.getDepartment = async (req, res, next) => {
  try {
    const [departments] = await pool.query(
      `SELECT d.*, u.name as manager_name
       FROM departments d
       LEFT JOIN users u ON d.manager_id = u.id
       WHERE d.id = ?`,
      [req.params.id]
    );

    if (departments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    // Get employees in department
    const [employees] = await pool.query(
      'SELECT id, name, email, role FROM users WHERE department = ?',
      [departments[0].name]
    );

    const department = departments[0];
    department.employees = employees;

    res.json({
      success: true,
      data: department
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create department
// @route   POST /api/departments
// @access  Private (Admin)
exports.createDepartment = async (req, res, next) => {
  try {
    const { name, description, manager_id } = req.body;

    const [result] = await pool.query(
      'INSERT INTO departments (name, description, manager_id) VALUES (?, ?, ?)',
      [name, description || null, manager_id || null]
    );

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'create_department', 'department', result.insertId, `Created department: ${name}`]
    );

    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
// @access  Private (Admin)
exports.updateDepartment = async (req, res, next) => {
  try {
    const { name, description, manager_id } = req.body;

    const [departments] = await pool.query('SELECT id FROM departments WHERE id = ?', [req.params.id]);
    if (departments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    if (manager_id !== undefined) {
      updates.push('manager_id = ?');
      params.push(manager_id);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    params.push(req.params.id);
    await pool.query(`UPDATE departments SET ${updates.join(', ')} WHERE id = ?`, params);

    res.json({
      success: true,
      message: 'Department updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete department
// @route   DELETE /api/departments/:id
// @access  Private (Admin)
exports.deleteDepartment = async (req, res, next) => {
  try {
    const [departments] = await pool.query('SELECT name FROM departments WHERE id = ?', [req.params.id]);
    
    if (departments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Department not found'
      });
    }

    await pool.query('DELETE FROM departments WHERE id = ?', [req.params.id]);

    res.json({
      success: true,
      message: 'Department deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
