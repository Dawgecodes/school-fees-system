const express = require('express');
const router = express.Router();
const { generatePaymentReport, generateBalanceReport, generateReceipt } = require('../controllers/pdfController');
const authMiddleware = require('../middleware/auth');

router.get('/payment-report', authMiddleware, generatePaymentReport);
router.get('/balance-report', authMiddleware, generateBalanceReport);
router.get('/receipt/:paymentId', authMiddleware, generateReceipt);

module.exports = router;