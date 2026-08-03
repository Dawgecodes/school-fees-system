const AfricasTalking = require('africastalking');
const Student = require('../models/Student');
const User = require('../models/User');

const at = AfricasTalking({
  username: process.env.AT_USERNAME,
  apiKey: process.env.AT_API_KEY
});

const sms = at.SMS;

// Send reminder to single parent
const sendReminder = async (req, res) => {
  try {
    const { studentId } = req.body;

    const student = await Student.findById(studentId)
      .populate('parent', 'name phone');

    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (student.balance === 0) return res.status(400).json({ message: 'Student has no balance' });

    const message = `Dear ${student.parent.name}, this is a reminder that ${student.name} has an outstanding fee balance of KES ${student.balance.toLocaleString()} for ${student.grade}. Please pay via M-Pesa through SchoolPay portal. Thank you.`;

    const result = await sms.send({
      to: [`+${student.parent.phone}`],
      message,
      from: 'SchoolPay'
    });

    res.json({
      message: '✅ Reminder sent successfully!',
      result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Send reminders to all parents with balance
const sendBulkReminders = async (req, res) => {
  try {
    const students = await Student.find({ balance: { $gt: 0 } })
      .populate('parent', 'name phone');

    if (students.length === 0) {
      return res.status(400).json({ message: 'No students with outstanding balance' });
    }

    let sent = 0
    let failed = 0

    for (const student of students) {
      try {
        const message = `Dear ${student.parent.name}, this is a reminder that ${student.name} has an outstanding fee balance of KES ${student.balance.toLocaleString()}. Please pay via SchoolPay portal. Thank you.`;

        await sms.send({
          to: [`+${student.parent.phone}`],
          message,
          from: 'SchoolPay'
        });
        sent++
      } catch (err) {
        failed++
      }
    }

    res.json({
      message: `✅ Reminders sent! ${sent} successful, ${failed} failed.`,
      sent,
      failed
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { sendReminder, sendBulkReminders };