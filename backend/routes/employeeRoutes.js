const express = require('express');
const router = express.Router();
const {
  getAllEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  changePassword
} = require('../controllers/employeeController');
const { protect, authorize } = require('../middleware/auth');
const { updateEmployeeValidation, validate } = require('../middleware/validator');

router.use(protect); // All routes require authentication

router.route('/')
  .get(authorize('admin', 'manager'), getAllEmployees)
  .post(authorize('admin'), createEmployee);

router.route('/:id')
  .get(getEmployee)
  .put(updateEmployeeValidation, validate, updateEmployee)
  .delete(authorize('admin'), deleteEmployee);

router.put('/:id/password', changePassword);

module.exports = router;
