const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getActivityLogs } = require('../controllers/activityLogController');

router.use(protect);

router.get('/', authorize('admin', 'manager'), getActivityLogs);

module.exports = router;
