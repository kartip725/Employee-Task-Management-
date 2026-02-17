const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getAdminStats,
  getManagerStats,
  getEmployeeStats
} = require('../controllers/dashboardController');

router.use(protect);

router.get('/admin', authorize('admin'), getAdminStats);
router.get('/manager', authorize('manager'), getManagerStats);
router.get('/employee', authorize('employee'), getEmployeeStats);

module.exports = router;
