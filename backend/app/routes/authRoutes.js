const express = require('express');
const authController = require('../controller/authController');
const authCheck = require('../middleware/authCheck');
const checkPermission = require('../middleware/rbacMiddleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/verify', authController.verify);
router.post('/login', authController.login);
router.post('/logout', authController.logout);

router.get('/dashboard', authCheck, authController.dashboard);
router.get('/profile', authCheck, authController.profile);

router.get('/all', authCheck, checkPermission('view_users'), authController.getAllUsers);
router.put('/:id', authCheck, checkPermission('manage_users'), authController.updateUser);
router.patch('/status/:id', authCheck, checkPermission('manage_users'), authController.toggleUserStatus);

module.exports = router;
