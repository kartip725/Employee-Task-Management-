const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAllTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask
} = require('../controllers/taskController');

router.use(protect);

router.route('/')
  .get(getAllTasks)
  .post(authorize('admin', 'manager'), createTask);

router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(authorize('admin', 'manager'), deleteTask);

module.exports = router;
