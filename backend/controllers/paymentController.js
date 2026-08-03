const axios = require('axios');
const Payment = require('../models/Payment');
const Student = require('../models/Student');

// Get Access Token
const getAccessToken = async () => {
  const auth = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
  ).toString('base64');

  const response = await axios.get(
    'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
    { headers: { Authorization: `Basic ${auth}` } }
  );
  return response.data.access_token;
};

// Pay Fees via M-Pesa STK Push
const payFees = async (req, res) => {
  try {
    const token = await getAccessToken();
    const { phone, amount, studentId, term, year } = req.body;

    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, '')
      .slice(0, 14);

    const password = Buffer.from(
      `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
    ).toString('base64');

    // Get student details
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const response = await axios.post(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      {
        BusinessShortCode: process.env.MPESA_SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount,
        PartyA: phone,
        PartyB: process.env.MPESA_SHORTCODE,
        PhoneNumber: phone,
        CallBackURL: process.env.MPESA_CALLBACK_URL,
        AccountReference: student.admissionNumber,
        TransactionDesc: `Fee payment for ${student.name}`
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // Save payment to database
    const payment = new Payment({
      student: studentId,
      parent: req.user.userId,
      amount,
      phone,
      status: 'pending',
      merchantRequestID: response.data.MerchantRequestID,
      checkoutRequestID: response.data.CheckoutRequestID,
      term,
      year
    });
    await payment.save();

    res.json({
      message: '✅ Payment request sent! Check your phone for PIN prompt.',
      data: response.data
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Handle M-Pesa Callback
const paymentCallback = async (req, res) => {
  try {
    const callbackData = req.body;
    const resultCode = callbackData.Body.stkCallback.ResultCode;
    const checkoutRequestID = callbackData.Body.stkCallback.CheckoutRequestID;

    const status = resultCode === 0 ? 'completed' : 'failed';
    const payment = await Payment.findOneAndUpdate(
      { checkoutRequestID },
      { status },
      { new: true }
    );

    // Update student balance if payment completed
    if (status === 'completed' && payment) {
      const student = await Student.findById(payment.student);
      await Student.findByIdAndUpdate(payment.student, {
        paidFees: student.paidFees + payment.amount,
        balance: student.balance - payment.amount
      });
    }

    res.json({ ResultCode: 0, ResultDesc: 'Success' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Payments (Admin)
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('student', 'name admissionNumber grade')
      .populate('parent', 'name phone')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get My Payments (Parent)
const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ parent: req.user.userId })
      .populate('student', 'name admissionNumber grade')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Student Payments
const getStudentPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ student: req.params.studentId })
      .populate('parent', 'name phone')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  payFees,
  paymentCallback,
  getAllPayments,
  getMyPayments,
  getStudentPayments
};