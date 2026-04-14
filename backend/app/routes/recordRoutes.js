const express = require('express');
const router = express.Router();
const recordController = require('../controller/recordController');
const authMiddleware = require('../middleware/authMiddleware');
const checkPermission = require('../middleware/rbacMiddleware');

router.use(authMiddleware);

router.post('/', checkPermission('create_record'), recordController.createRecord);

router.get('/', checkPermission('read_record'), recordController.getAllRecords);

router.get('/:id', checkPermission('read_record'), recordController.getRecordById);

router.put('/:id', checkPermission('update_record'), recordController.updateRecord);

router.delete('/:id', checkPermission('delete_record'), recordController.deleteRecord);

module.exports = router;
