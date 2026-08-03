const Student = require('../models/Student');
const User = require('../models/User');
const FeeStructure = require('../models/FeeStructure');

// Add Student (Admin only)
const addStudent = async (req, res) => {
  try {
    const { name, admissionNumber, grade, parentEmail } = req.body;

    // Find parent
    const parent = await User.findOne({ email: parentEmail });
    if (!parent) return res.status(404).json({ message: 'Parent not found' });

    // Get fee structure for grade
    const feeStructure = await FeeStructure.findOne({ grade });
    const totalFees = feeStructure ? feeStructure.totalFee : 0;

    const student = new Student({
      name,
      admissionNumber,
      grade,
      parent: parent._id,
      totalFees,
      balance: totalFees,
    });
    await student.save();

    // Add student to parent
    await User.findByIdAndUpdate(parent._id, {
      $push: { students: student._id }
    });

    res.status(201).json({ message: 'Student added successfully', student });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Students (Admin)
const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate('parent', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get My Students (Parent)
const getMyStudents = async (req, res) => {
  try {
    const students = await Student.find({ parent: req.user.userId })
      .populate('parent', 'name email phone');
    console.log('User ID:', req.user.userId);
    console.log('Students found:', students.length);
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Single Student
const getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('parent', 'name email phone');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Student
const updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json({ message: 'Student updated successfully', student });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { addStudent, getAllStudents, getMyStudents, getStudent, updateStudent };