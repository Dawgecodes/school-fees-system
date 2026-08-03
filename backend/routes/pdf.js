const express = require('express');
const router = express.Router();
const { generatePaymentReport, generateBalanceReport } = require('../controllers/pdfController');
const authMiddleware = require('../middleware/auth');

router.get('/payment-report', authMiddleware, generatePaymentReport);
router.get('/balance-report', authMiddleware, generateBalanceReport);

module.exports = router;