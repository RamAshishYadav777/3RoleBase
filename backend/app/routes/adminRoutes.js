const express = require('express');
const adminAuthController = require('../controller/adminAuthController');
const adminAuthCheck = require('../middleware/adminAuthCheck');

const router = express.Router();

router.post('/login', adminAuthController.loginPost);
router.post('/logout', adminAuthController.logout);

router.get('/dashboard', adminAuthCheck, adminAuthController.dashboard);

module.exports = router;
