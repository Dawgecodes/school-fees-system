const express = require('express');
const router = express.Router();
const {
  createFeeStructure,
  getAllFeeStructures,
  getFeeByGrade,
  updateFeeStructure
} = require('../controllers/feesController');
const authMiddleware = require('../middleware/auth');

router.post('/create', authMiddleware, createFeeStructure);
router.get('/all', authMiddleware, getAllFeeStructures);
router.get('/grade/:grade', authMiddleware, getFeeByGrade);
router.put('/update/:id', authMiddleware, updateFeeStructure);

module.exports = router;