const express = require('express');
const router = express.Router();
const {
  payFees,
  paymentCallback,
  getAllPayments,
  getMyPayments,
  getStudentPayments
} = require('../controllers/paymentController');
const authMiddleware = require('../middleware/auth');

router.post('/pay', authMiddleware, payFees);
router.post('/callback', paymentCallback);
router.get('/all', authMiddleware, getAllPayments);
router.get('/my', authMiddleware, getMyPayments);
router.get('/student/:studentId', authMiddleware, getStudentPayments);
router.put('/update/:id', authMiddleware, async (req, res) => {
  try {
    const Payment = require('../models/Payment')
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { status: 'completed' },
      { new: true }
    )
    res.json(payment)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})
router.put('/update/:id', authMiddleware, async (req, res) => {
  try {
    const payment = await require('../models/Payment').findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;