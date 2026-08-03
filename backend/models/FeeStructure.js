const mongoose = require('mongoose');

const feeStructureSchema = new mongoose.Schema({
  grade: { type: String, required: true },
  term: { type: String, required: true },
  year: { type: Number, required: true },
  tuitionFee: { type: Number, required: true },
  activityFee: { type: Number, default: 0 },
  examFee: { type: Number, default: 0 },
  totalFee: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FeeStructure', feeStructureSchema);