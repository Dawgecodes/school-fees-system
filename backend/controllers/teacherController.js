const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Payment = require('../models/Payment');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register Teacher
const registerTeacher = async (req, res) => {
  try {
    const { name, email, phone, password, grade, subject } = req.body;

    const existingTeacher = await Teacher.findOne({ email });
    if (existingTeacher) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const teacher = new Teacher({
      name, email, phone,
      password: hashedPassword,
      grade, subject
    });
    await teacher.save();

    const token = jwt.sign(
      { teacherId: teacher._id, email: teacher.email, role: 'teacher', grade: teacher.grade },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Teacher registered successfully',
      token,
      teacher: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        grade: teacher.grade,
        subject: teacher.subject,
        role: 'teacher'
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Login Teacher
const loginTeacher = async (req, res) => {
  try {
    const { email, password } = req.body;

    const teacher = await Teacher.findOne({ email });
    if (!teacher) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isValidPassword = await bcrypt.compare(password, teacher.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { teacherId: teacher._id, email: teacher.email, role: 'teacher', grade: teacher.grade },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      teacher: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        grade: teacher.grade,
        subject: teacher.subject,
        role: 'teacher'
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Class Students with Payment Status
const getClassStudents = async (req, res) => {
  try {
    const grade = req.teacher.grade;

    const students = await Student.find({ grade })
      .populate('parent', 'name phone email')
      .sort({ name: 1 });

    const studentsWithPayments = await Promise.all(
      students.map(async (student) => {
        const payments = await Payment.find({
          student: student._id,
          status: 'completed'
        }).sort({ createdAt: -1 });

        return {
          ...student.toObject(),
          payments,
          lastPayment: payments[0] || null,
          hasPaid: student.balance === 0,
          paymentCount: payments.length
        };
      })
    );

    res.json({
      grade,
      totalStudents: students.length,
      paidStudents: studentsWithPayments.filter(s => s.hasPaid).length,
      unpaidStudents: studentsWithPayments.filter(s => !s.hasPaid).length,
      students: studentsWithPayments
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Teachers (Admin)
const getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find().select('-password');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { registerTeacher, loginTeacher, getClassStudents, getAllTeachers };