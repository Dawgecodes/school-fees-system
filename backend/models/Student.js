const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  admissionNumber: { type: String, required: true, unique: true },
  grade: { type: String, required: true },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  totalFees: { type: Number, default: 0 },
  paidFees: { type: Number, default: 0 },
  balance: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', studentSchema);