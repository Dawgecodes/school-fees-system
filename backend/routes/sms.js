const express = require('express');
const router = express.Router();
const { sendReminder, sendBulkReminders } = require('../controllers/smsController');
const authMiddleware = require('../middleware/auth');

router.post('/reminder', authMiddleware, sendReminder);
router.post('/bulk-reminder', authMiddleware, sendBulkReminders);

module.exports = router;