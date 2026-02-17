const { pool } = require('../config/database');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
exports.getAllProjects = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, priority } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, u.name as manager_name,
      (SELECT COUNT(*) FROM project_members WHERE project_id = p.id) as team_count
      FROM projects p
      LEFT JOIN users u ON p.manager_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
    }

    if (priority) {
      query += ' AND p.priority = ?';
      params.push(priority);
    }

    // Get total count
    const countQuery = query.replace('SELECT p.*, u.name as manager_name, (SELECT COUNT(*) FROM project_members WHERE project_id = p.id) as team_count', 'SELECT COUNT(*) as total');
    const [countResult] = await pool.query(countQuery, params);
    const total = countResult[0].total;

    // Get paginated results
    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [projects] = await pool.query(query, params);

    res.json({
      success: true,
      count: projects.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: projects
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
exports.getProject = async (req, res, next) => {
  try {
    const [projects] = await pool.query(
      `SELECT p.*, u.name as manager_name
       FROM projects p
       LEFT JOIN users u ON p.manager_id = u.id
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (projects.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Get team members
    const [members] = await pool.query(
      `SELECT pm.*, u.name, u.email, u.role
       FROM project_members pm
       JOIN users u ON pm.user_id = u.id
       WHERE pm.project_id = ?`,
      [req.params.id]
    );

    const project = projects[0];
    project.team_members = members;

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create project
// @route   POST /api/projects
// @access  Private (Admin, Manager)
exports.createProject = async (req, res, next) => {
  try {
    const { name, description, start_date, end_date, status, priority, budget, manager_id, team_members } = req.body;

    const [result] = await pool.query(
      'INSERT INTO projects (name, description, start_date, end_date, status, priority, budget, manager_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [name, description, start_date || null, end_date || null, status || 'planning', priority || 'medium', budget || null, manager_id || req.user.id]
    );

    // Add team members
    if (team_members && team_members.length > 0) {
      const memberValues = team_members.map(userId => [result.insertId, userId]);
      await pool.query(
        'INSERT INTO project_members (project_id, user_id) VALUES ?',
        [memberValues]
      );
    }

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'create_project', 'project', result.insertId, `Created project: ${name}`]
    );

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin, Manager)
exports.updateProject = async (req, res, next) => {
  try {
    const { name, description, start_date, end_date, status, priority, budget, progress, manager_id } = req.body;

    const [projects] = await pool.query('SELECT id FROM projects WHERE id = ?', [req.params.id]);
    if (projects.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }
    if (description) {
      updates.push('description = ?');
      params.push(description);
    }
    if (start_date) {
      updates.push('start_date = ?');
      params.push(start_date);
    }
    if (end_date) {
      updates.push('end_date = ?');
      params.push(end_date);
    }
    if (status) {
      updates.push('status = ?');
      params.push(status);
    }
    if (priority) {
      updates.push('priority = ?');
      params.push(priority);
    }
    if (budget !== undefined) {
      updates.push('budget = ?');
      params.push(budget);
    }
    if (progress !== undefined) {
      updates.push('progress = ?');
      params.push(progress);
    }
    if (manager_id) {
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
    await pool.query(`UPDATE projects SET ${updates.join(', ')} WHERE id = ?`, params);

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'update_project', 'project', req.params.id, `Updated project ID: ${req.params.id}`]
    );

    res.json({
      success: true,
      message: 'Project updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin)
exports.deleteProject = async (req, res, next) => {
  try {
    const [projects] = await pool.query('SELECT name FROM projects WHERE id = ?', [req.params.id]);
    
    if (projects.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    await pool.query('DELETE FROM projects WHERE id = ?', [req.params.id]);

    // Log activity
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, description) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, 'delete_project', 'project', req.params.id, `Deleted project: ${projects[0].name}`]
    );

    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add team member to project
// @route   POST /api/projects/:id/members
// @access  Private (Admin, Manager)
exports.addTeamMember = async (req, res, next) => {
  try {
    const { user_id } = req.body;

    await pool.query(
      'INSERT INTO project_members (project_id, user_id) VALUES (?, ?)',
      [req.params.id, user_id]
    );

    res.status(201).json({
      success: true,
      message: 'Team member added successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove team member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private (Admin, Manager)
exports.removeTeamMember = async (req, res, next) => {
  try {
    await pool.query(
      'DELETE FROM project_members WHERE project_id = ? AND user_id = ?',
      [req.params.id, req.params.userId]
    );

    res.json({
      success: true,
      message: 'Team member removed successfully'
    });
  } catch (error) {
    next(error);
  }
};
