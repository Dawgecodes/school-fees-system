const PDFDocument = require('pdfkit');
const Payment = require('../models/Payment');
const Student = require('../models/Student');

// Generate Payment Report PDF
const generatePaymentReport = async (req, res) => {
  try {
    const payments = await Payment.find({ status: 'completed' })
      .populate('student', 'name admissionNumber grade')
      .populate('parent', 'name phone')
      .sort({ createdAt: -1 });

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=payment-report.pdf');

    doc.pipe(res);

    // Header
    doc.fontSize(24)
      .fillColor('#1a237e')
      .text('🏫 SchoolPay', { align: 'center' });

    doc.fontSize(16)
      .fillColor('#333')
      .text('Fee Payment Report', { align: 'center' });

    doc.fontSize(12)
      .fillColor('#666')
      .text(`Generated on: ${new Date().toDateString()}`, { align: 'center' });

    doc.moveDown();

    // Divider
    doc.moveTo(50, doc.y)
      .lineTo(550, doc.y)
      .strokeColor('#1a237e')
      .lineWidth(2)
      .stroke();

    doc.moveDown();

    // Summary
    doc.fontSize(14)
      .fillColor('#1a237e')
      .text('Summary', { underline: true });

    doc.moveDown(0.5);

    doc.fontSize(12)
      .fillColor('#333')
      .text(`Total Payments: ${payments.length}`)
      .text(`Total Revenue: KES ${totalRevenue.toLocaleString()}`)
      .text(`Report Date: ${new Date().toDateString()}`);

    doc.moveDown();

    // Divider
    doc.moveTo(50, doc.y)
      .lineTo(550, doc.y)
      .strokeColor('#ddd')
      .lineWidth(1)
      .stroke();

    doc.moveDown();

    // Table Header
    doc.fontSize(14)
      .fillColor('#1a237e')
      .text('Payment Details', { underline: true });

    doc.moveDown(0.5);

    // Column headers
    doc.fontSize(11)
      .fillColor('white');

    // Header background
    doc.rect(50, doc.y, 500, 20)
      .fillColor('#1a237e')
      .fill();

    const headerY = doc.y - 15;
    doc.fillColor('white')
      .fontSize(10)
      .text('Student', 55, headerY)
      .text('Grade', 180, headerY)
      .text('Amount', 270, headerY)
      .text('Term', 360, headerY)
      .text('Date', 440, headerY);

    doc.moveDown(0.5);

    // Payment rows
    payments.forEach((payment, index) => {
      const rowY = doc.y;
      const bgColor = index % 2 === 0 ? '#f8fafc' : 'white';

      doc.rect(50, rowY, 500, 20)
        .fillColor(bgColor)
        .fill();

      doc.fillColor('#333')
        .fontSize(9)
        .text(payment.student?.name || 'N/A', 55, rowY + 5)
        .text(payment.student?.grade || 'N/A', 180, rowY + 5)
        .text(`KES ${payment.amount?.toLocaleString()}`, 270, rowY + 5)
        .text(payment.term || 'N/A', 360, rowY + 5)
        .text(new Date(payment.createdAt).toLocaleDateString(), 440, rowY + 5);

      doc.moveDown(0.8);
    });

    doc.moveDown();

    // Total
    doc.moveTo(50, doc.y)
      .lineTo(550, doc.y)
      .strokeColor('#1a237e')
      .lineWidth(2)
      .stroke();

    doc.moveDown(0.5);

    doc.fontSize(12)
      .fillColor('#1a237e')
      .text(`TOTAL REVENUE: KES ${totalRevenue.toLocaleString()}`, { align: 'right' });

    doc.moveDown();

    // Footer
    doc.fontSize(10)
      .fillColor('#666')
      .text('SchoolPay — Kenya\'s #1 School Fees Platform', { align: 'center' })
      .text('Generated automatically by SchoolPay System', { align: 'center' });

    doc.end();

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Generate Student Balance Report
const generateBalanceReport = async (req, res) => {
  try {
    const students = await Student.find()
      .populate('parent', 'name phone')
      .sort({ grade: 1 });

    const totalBalance = students.reduce((sum, s) => sum + s.balance, 0);
    const totalPaid = students.reduce((sum, s) => sum + s.paidFees, 0);
    const fullyPaid = students.filter(s => s.balance === 0).length;
    const unpaid = students.filter(s => s.balance > 0).length;

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=balance-report.pdf');

    doc.pipe(res);

    // Header
    doc.fontSize(24)
      .fillColor('#1a237e')
      .text('🏫 SchoolPay', { align: 'center' });

    doc.fontSize(16)
      .fillColor('#333')
      .text('Student Balance Report', { align: 'center' });

    doc.fontSize(12)
      .fillColor('#666')
      .text(`Generated on: ${new Date().toDateString()}`, { align: 'center' });

    doc.moveDown();

    doc.moveTo(50, doc.y)
      .lineTo(550, doc.y)
      .strokeColor('#1a237e')
      .lineWidth(2)
      .stroke();

    doc.moveDown();

    // Summary
    doc.fontSize(14)
      .fillColor('#1a237e')
      .text('Summary', { underline: true });

    doc.moveDown(0.5);

    doc.fontSize(12)
      .fillColor('#333')
      .text(`Total Students: ${students.length}`)
      .text(`Fully Paid: ${fullyPaid}`)
      .text(`Outstanding Balance: ${unpaid}`)
      .text(`Total Collected: KES ${totalPaid.toLocaleString()}`)
      .text(`Total Outstanding: KES ${totalBalance.toLocaleString()}`);

    doc.moveDown();

    doc.moveTo(50, doc.y)
      .lineTo(550, doc.y)
      .strokeColor('#ddd')
      .lineWidth(1)
      .stroke();

    doc.moveDown();

    // Table
    doc.fontSize(14)
      .fillColor('#1a237e')
      .text('Student Balances', { underline: true });

    doc.moveDown(0.5);

    // Header
    doc.rect(50, doc.y, 500, 20)
      .fillColor('#1a237e')
      .fill();

    const headerY = doc.y - 15;
    doc.fillColor('white')
      .fontSize(10)
      .text('Student', 55, headerY)
      .text('Grade', 180, headerY)
      .text('Total Fees', 250, headerY)
      .text('Paid', 340, headerY)
      .text('Balance', 420, headerY)
      .text('Status', 490, headerY);

    doc.moveDown(0.5);

    students.forEach((student, index) => {
      const rowY = doc.y;
      const bgColor = index % 2 === 0 ? '#f8fafc' : 'white';

      doc.rect(50, rowY, 500, 20)
        .fillColor(bgColor)
        .fill();

      const status = student.balance === 0 ? 'PAID' : 'OWING'
      const statusColor = student.balance === 0 ? '#4CAF50' : '#f44336'

      doc.fillColor('#333')
        .fontSize(9)
        .text(student.name, 55, rowY + 5)
        .text(student.grade, 180, rowY + 5)
        .text(`KES ${student.totalFees.toLocaleString()}`, 250, rowY + 5)
        .text(`KES ${student.paidFees.toLocaleString()}`, 340, rowY + 5)
        .text(`KES ${student.balance.toLocaleString()}`, 420, rowY + 5);

      doc.fillColor(statusColor)
        .text(status, 490, rowY + 5);

      doc.moveDown(0.8);
    });

    doc.moveDown();

    doc.moveTo(50, doc.y)
      .lineTo(550, doc.y)
      .strokeColor('#1a237e')
      .lineWidth(2)
      .stroke();

    doc.moveDown(0.5);

    doc.fontSize(12)
      .fillColor('#1a237e')
      .text(`TOTAL OUTSTANDING: KES ${totalBalance.toLocaleString()}`, { align: 'right' });

    doc.moveDown();

    doc.fontSize(10)
      .fillColor('#666')
      .text('SchoolPay — Kenya\'s #1 School Fees Platform', { align: 'center' });

    doc.end();

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
  const downloadReport = async (type) => {
  try {
    const response = await axios.get(`${API}/pdf/${type}`, {
      headers,
      responseType: 'blob'
    })
    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `${type}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    setMessage('✅ Report downloaded successfully!')
  } catch (err) {
    setError('Failed to download report')
  }
}
};
// Generate Payment Receipt
const generateReceipt = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId)
      .populate('student', 'name admissionNumber grade')
      .populate('parent', 'name phone email');

    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    const doc = new PDFDocument({ margin: 50, size: 'A5' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=receipt-${payment._id}.pdf`);

    doc.pipe(res);

    // Header Background
    doc.rect(0, 0, 420, 120)
      .fillColor('#1a237e')
      .fill();

    // School Logo/Name
    doc.fontSize(24)
      .fillColor('white')
      .text('🏫 SchoolPay', 50, 30, { align: 'center' });

    doc.fontSize(12)
      .fillColor('#90caf9')
      .text('Official Fee Payment Receipt', 50, 65, { align: 'center' });

    doc.fontSize(10)
      .fillColor('white')
      .text(`Receipt No: ${payment._id.toString().slice(-8).toUpperCase()}`, 50, 90, { align: 'center' });

    doc.moveDown(4);

    // Status Badge
    const statusColor = payment.status === 'completed' ? '#4CAF50' : '#FF9800';
    doc.rect(50, doc.y, 320, 30)
      .fillColor(statusColor)
      .fill();

    doc.fontSize(12)
      .fillColor('white')
      .text(
        payment.status === 'completed' ? '✅ PAYMENT CONFIRMED' : '⏳ PAYMENT PENDING',
        50, doc.y - 22,
        { align: 'center' }
      );

    doc.moveDown(2);

    // Receipt Details
    doc.fontSize(14)
      .fillColor('#1a237e')
      .text('Payment Details', 50, doc.y, { underline: true });

    doc.moveDown(0.5);

    const detailsY = doc.y;

    // Draw details box
    doc.rect(50, detailsY, 320, 180)
      .strokeColor('#e0e0e0')
      .lineWidth(1)
      .stroke();

    const addDetail = (label, value, y) => {
      doc.fontSize(10)
        .fillColor('#666')
        .text(label, 60, y);
      doc.fontSize(10)
        .fillColor('#333')
        .text(value, 200, y, { width: 160 });
    };

    addDetail('Student Name:', payment.student?.name || 'N/A', detailsY + 15);
    addDetail('Admission No:', payment.student?.admissionNumber || 'N/A', detailsY + 35);
    addDetail('Grade:', payment.student?.grade || 'N/A', detailsY + 55);
    addDetail('Parent Name:', payment.parent?.name || 'N/A', detailsY + 75);
    addDetail('Phone:', payment.parent?.phone || 'N/A', detailsY + 95);
    addDetail('Term:', payment.term || 'N/A', detailsY + 115);
    addDetail('Payment Date:', new Date(payment.createdAt).toDateString(), detailsY + 135);
    addDetail('Payment Method:', 'M-Pesa', detailsY + 155);

    doc.moveDown(12);

    // Amount Box
    doc.rect(50, doc.y, 320, 50)
      .fillColor('#f0f4f8')
      .fill();

    doc.fontSize(12)
      .fillColor('#666')
      .text('Amount Paid', 60, doc.y - 40);

    doc.fontSize(24)
      .fillColor('#1a237e')
      .text(`KES ${payment.amount?.toLocaleString()}`, 60, doc.y - 30, { align: 'right', width: 300 });

    doc.moveDown(3);

    // Divider
    doc.moveTo(50, doc.y)
      .lineTo(370, doc.y)
      .strokeColor('#ddd')
      .lineWidth(1)
      .stroke();

    doc.moveDown(0.5);

    // Footer
    doc.fontSize(9)
      .fillColor('#666')
      .text('This is an official payment receipt from SchoolPay.', 50, doc.y, { align: 'center' })
      .text('For any queries, contact your school admin.', 50, doc.y + 12, { align: 'center' })
      .text(`Generated on: ${new Date().toDateString()}`, 50, doc.y + 24, { align: 'center' });

    doc.end();

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
module.exports = { generatePaymentReport, generateBalanceReport, generateReceipt };