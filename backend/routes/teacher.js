const express = require('express');
const router = express.Router();
const {
  registerTeacher,
  loginTeacher,
  getClassStudents,
  getAllTeachers
} = require('../controllers/teacherController');
const teacherAuth = require('../middleware/teacherAuth');
const authMiddleware = require('../middleware/auth');

router.post('/register', registerTeacher);
router.post('/login', loginTeacher);
router.get('/class', teacherAuth, getClassStudents);
router.get('/all', authMiddleware, getAllTeachers);

module.exports = router;