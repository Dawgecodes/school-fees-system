const express = require('express');
const router = express.Router();
const {
  addStudent,
  getAllStudents,
  getMyStudents,
  getStudent,
  updateStudent
} = require('../controllers/studentController');
const authMiddleware = require('../middleware/auth');

router.post('/add', authMiddleware, addStudent);
router.get('/all', authMiddleware, getAllStudents);
router.get('/my', authMiddleware, getMyStudents);
router.get('/:id', authMiddleware, getStudent);
router.put('/update/:id', authMiddleware, updateStudent);

module.exports = router;