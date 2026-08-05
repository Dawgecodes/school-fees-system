const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/student');
const feesRoutes = require('./routes/fees');
const paymentRoutes = require('./routes/payment');
const smsRoutes = require('./routes/sms');
const pdfRoutes = require('./routes/pdf');
const teacherRoutes = require('./routes/teacher');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/fees', feesRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/teachers', teacherRoutes);
app.get('/', (req, res) => {
  res.send('School Fees Payment System API is running...');
});

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas'))
  .catch((err) => console.log('❌ MongoDB error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});