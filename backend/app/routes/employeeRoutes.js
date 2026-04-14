const express = require('express');
const router = express.Router();
const employeeController = require('../controller/employeeController');
const authMiddleware = require('../middleware/authMiddleware');
const checkPermission = require('../middleware/rbacMiddleware');

router.use(authMiddleware);

router.post('/', checkPermission('create_record'), employeeController.createEmployee);
router.get('/', checkPermission('read_record'), employeeController.getAllEmployees);
router.get('/:id', checkPermission('read_record'), employeeController.getEmployeeById);
router.put('/:id', checkPermission('update_record'), employeeController.updateEmployee);
router.delete('/:id', checkPermission('delete_record'), employeeController.deleteEmployee);

module.exports = router;
