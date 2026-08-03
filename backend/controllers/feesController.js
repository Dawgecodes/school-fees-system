const FeeStructure = require('../models/FeeStructure');

// Create Fee Structure (Admin)
const createFeeStructure = async (req, res) => {
  try {
    const { grade, term, year, tuitionFee, activityFee, examFee } = req.body;
    const totalFee = Number(tuitionFee) + Number(activityFee) + Number(examFee);

    const feeStructure = new FeeStructure({
      grade,
      term,
      year,
      tuitionFee,
      activityFee,
      examFee,
      totalFee
    });
    await feeStructure.save();

    res.status(201).json({ message: 'Fee structure created', feeStructure });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Fee Structures
const getAllFeeStructures = async (req, res) => {
  try {
    const feeStructures = await FeeStructure.find().sort({ createdAt: -1 });
    res.json(feeStructures);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Fee Structure by Grade
const getFeeByGrade = async (req, res) => {
  try {
    const feeStructure = await FeeStructure.findOne({ grade: req.params.grade });
    if (!feeStructure) return res.status(404).json({ message: 'Fee structure not found' });
    res.json(feeStructure);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Fee Structure
const updateFeeStructure = async (req, res) => {
  try {
    const { tuitionFee, activityFee, examFee } = req.body;
    const totalFee = Number(tuitionFee) + Number(activityFee) + Number(examFee);

    const feeStructure = await FeeStructure.findByIdAndUpdate(
      req.params.id,
      { ...req.body, totalFee },
      { new: true }
    );
    res.json({ message: 'Fee structure updated', feeStructure });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { createFeeStructure, getAllFeeStructures, getFeeByGrade, updateFeeStructure };