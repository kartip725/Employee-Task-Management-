const { pool } = require('../config/database');

// @desc    Get admin dashboard statistics
// @route   GET /api/dashboard/admin
// @access  Private (Admin)
exports.getAdminStats = async (req, res, next) => {
  try {
    // Total employees
    const [employees] = await pool.query('SELECT COUNT(*) as count FROM users');
    
    // Total tasks
    const [tasks] = await pool.query('SELECT COUNT(*) as count FROM tasks');
    
    // Total projects
    const [projects] = await pool.query('SELECT COUNT(*) as count FROM projects');
    
    // Total departments
    const [departments] = await pool.query('SELECT COUNT(*) as count FROM departments');
    
    // Tasks by status
    const [tasksByStatus] = await pool.query(
      'SELECT status, COUNT(*) as count FROM tasks GROUP BY status'
    );
    
    // Recent activities
    const [recentActivities] = await pool.query(
      `SELECT al.*, u.name as user_name 
       FROM activity_logs al 
       LEFT JOIN users u ON al.user_id = u.id 
       ORDER BY al.created_at DESC LIMIT 10`
    );

    res.json({
      success: true,
      data: {
        totalEmployees: employees[0].count,
        totalTasks: tasks[0].count,
        totalProjects: projects[0].count,
        totalDepartments: departments[0].count,
        tasksByStatus,
        recentActivities
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get manager dashboard statistics
// @route   GET /api/dashboard/manager
// @access  Private (Manager)
exports.getManagerStats = async (req, res, next) => {
  try {
    // Projects managed
    const [projects] = await pool.query(
      'SELECT COUNT(*) as count FROM projects WHERE manager_id = ?',
      [req.user.id]
    );
    
    // Tasks in managed projects
    const [tasks] = await pool.query(
      `SELECT COUNT(*) as count FROM tasks t 
       JOIN projects p ON t.project_id = p.id 
       WHERE p.manager_id = ?`,
      [req.user.id]
    );
    
    // Team members
    const [teamMembers] = await pool.query(
      `SELECT COUNT(DISTINCT pm.user_id) as count 
       FROM project_members pm 
       JOIN projects p ON pm.project_id = p.id 
       WHERE p.manager_id = ?`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: {
        totalProjects: projects[0].count,
        totalTasks: tasks[0].count,
        totalTeamMembers: teamMembers[0].count
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get employee dashboard statistics
// @route   GET /api/dashboard/employee
// @access  Private (Employee)
exports.getEmployeeStats = async (req, res, next) => {
  try {
    // My tasks
    const [tasks] = await pool.query(
      'SELECT COUNT(*) as count FROM tasks WHERE assigned_to = ?',
      [req.user.id]
    );
    
    // Tasks by status
    const [tasksByStatus] = await pool.query(
      'SELECT status, COUNT(*) as count FROM tasks WHERE assigned_to = ? GROUP BY status',
      [req.user.id]
    );
    
    // My projects
    const [projects] = await pool.query(
      `SELECT COUNT(DISTINCT pm.project_id) as count 
       FROM project_members pm 
       WHERE pm.user_id = ?`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: {
        totalTasks: tasks[0].count,
        tasksByStatus,
        totalProjects: projects[0].count
      }
    });
  } catch (error) {
    next(error);
  }
};
