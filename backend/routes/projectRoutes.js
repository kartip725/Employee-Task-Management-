const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAllProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addTeamMember,
  removeTeamMember
} = require('../controllers/projectController');

router.use(protect);

router.route('/')
  .get(getAllProjects)
  .post(authorize('admin', 'manager'), createProject);

router.route('/:id')
  .get(getProject)
  .put(authorize('admin', 'manager'), updateProject)
  .delete(authorize('admin'), deleteProject);

router.route('/:id/members')
  .post(authorize('admin', 'manager'), addTeamMember);

router.route('/:id/members/:userId')
  .delete(authorize('admin', 'manager'), removeTeamMember);

module.exports = router;
