const { pool } = require('../config/database');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
exports.getAllTasks = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, priority, assigned_to, project_id } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT t.*, u.name as assigned_to_name, p.name as project_name 
      FROM tasks t 
      LEFT JOIN users u ON t.assigned_to = u.id 
      LEFT JOIN projects p ON t.project_id = p.id 
      WHERE 1=1
    `;
    const params = [];

    // Role-based filtering
    if (req.user.role === 'employee') {
      query += ' AND t.assigned_to = ?';
      params.push(req.user.id);
    }

    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }

    if (priority) {
      query += ' AND t.priority = ?';
      params.push(priority);
    }

    if (assigned_to) {
      query += ' AND t.assigned_to = ?';
      params.push(assigned_to);
    }

    if (project_id) {
      query += ' AND t.project_id = ?';
      params.push(project_id);
    }

    // Get total count
    const countQuery = query.replace('SELECT t.*, u.name as assigned_to_name, p.name as project_name', 'SELECT COUNT(*) as total');
    const [countResult] = await pool.query(countQuery, params);
    const total = countResult[0].total;

    // Get paginated results
    query += ' ORDER BY t.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [tasks] = await pool.query(query, params);

    res.json({
      success: true,
      count: tasks.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: tasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
  try {
    const [tasks] = await pool.query(
      `SELECT t.*, u.name as assigned_to_name, p.name as project_name 
       FROM tasks t 
       LEFT JOIN users u ON t.assigned_to = u.id 
       LEFT JOIN projects p ON t.project_id = p.id 
       WHERE t.id = ?`,
      [req.params.id]
    );

    if (tasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      data: tasks[0]
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private (Admin, Manager)
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, assigned_to, project_id, priority, due_date } = req.body;

    const [result] = await pool.query(
      'INSERT INTO tasks (title, description, assigned_to, project_id, priority, due_date, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description, assigned_to, project_id || null, priority || 'medium', due_date || null, req.user.id]
    );

    // Create notification
    if (assigned_to) {
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [assigned_to, 'New Task Assigned', `You have been assigned a new task: ${title}`, 'task_assigned']
      );
    }

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'create_task', 'task', result.insertId, `Created task: ${title}`]
    );

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, due_date, assigned_to, project_id } = req.body;

    const [tasks] = await pool.query('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (tasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const updates = [];
    const params = [];

    if (title) {
      updates.push('title = ?');
      params.push(title);
    }
    if (description) {
      updates.push('description = ?');
      params.push(description);
    }
    if (status) {
      updates.push('status = ?');
      params.push(status);
    }
    if (priority) {
      updates.push('priority = ?');
      params.push(priority);
    }
    if (due_date) {
      updates.push('due_date = ?');
      params.push(due_date);
    }
    if (assigned_to) {
      updates.push('assigned_to = ?');
      params.push(assigned_to);
    }
    if (project_id !== undefined) {
      updates.push('project_id = ?');
      params.push(project_id);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    params.push(req.params.id);
    await pool.query(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`, params);

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'update_task', 'task', req.params.id, `Updated task ID: ${req.params.id}`]
    );

    res.json({
      success: true,
      message: 'Task updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private (Admin, Manager)
exports.deleteTask = async (req, res, next) => {
  try {
    const [tasks] = await pool.query('SELECT title FROM tasks WHERE id = ?', [req.params.id]);
    
    if (tasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    await pool.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'delete_task', 'task', req.params.id, `Deleted task: ${tasks[0].title}`]
    );

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
