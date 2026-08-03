import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'

const API = 'http://localhost:5000/api'

function ParentDashboard() {
  const navigate = useNavigate()
  const [students, setStudents] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPayForm, setShowPayForm] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [payForm, setPayForm] = useState({ phone: '', amount: '', term: 'Term 1', paymentType: 'full' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [paying, setPaying] = useState(false)

  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [studentsRes, paymentsRes] = await Promise.all([
        axios.get(`${API}/students/my`, { headers }),
        axios.get(`${API}/payments/my`, { headers }),
      ])
      setStudents(studentsRes.data)
      setPayments(paymentsRes.data)
    } catch (err) {
      setError('Failed to load data')
    }
    setLoading(false)
  }

  const handlePayment = async () => {
    if (!payForm.phone || !payForm.amount) {
      setError('Please fill in all fields')
      return
    }
    if (!payForm.phone.startsWith('254') || payForm.phone.length !== 12) {
      setError('Phone must be in format 254XXXXXXXXX')
      return
    }
    if (Number(payForm.amount) < 1) {
      setError('Amount must be at least KES 1')
      return
    }

    setPaying(true)
    setError('')
    try {
      const res = await axios.post(`${API}/payments/pay`, {
        phone: payForm.phone,
        amount: payForm.amount,
        studentId: selectedStudent._id,
        term: payForm.term,
        year: new Date().getFullYear()
      }, { headers })
      setMessage(`✅ ${res.data.message}`)
      setShowPayForm(false)
      setPayForm({ phone: '', amount: '', term: 'Term 1', paymentType: 'full' })
      fetchData()
    } catch (err) {
      setError(err.response?.data?.error || 'Payment failed. Try again.')
    }
    setPaying(false)
  }

  const getPaymentProgress = (student) => {
    if (student.totalFees === 0) return 0
    return Math.round((student.paidFees / student.totalFees) * 100)
  }

  const getProgressColor = (progress) => {
    if (progress >= 100) return '#4CAF50'
    if (progress >= 50) return '#FF9800'
    return '#f44336'
  }

  const totalBalance = students.reduce((sum, s) => sum + s.balance, 0)
  const totalPaid = students.reduce((sum, s) => sum + s.paidFees, 0)
  const completedPayments = payments.filter(p => p.status === 'completed').length

  if (loading) return (
    <div style={styles.loadingScreen}>
      <div style={styles.loadingSpinner}>🏫</div>
      <p>Loading your portal...</p>
    </div>
  )

  return (
    <div style={styles.container}>
      <Navbar />

      <div style={styles.content}>
        {message && (
          <div style={styles.successAlert}>
            <span>✅</span>
            <p>{message}</p>
            <button onClick={() => setMessage('')} style={styles.closeAlert}>✕</button>
          </div>
        )}
        {error && (
          <div style={styles.errorAlert}>
            <span>❌</span>
            <p>{error}</p>
            <button onClick={() => setError('')} style={styles.closeAlert}>✕</button>
          </div>
        )}

        {/* Welcome Banner */}
        <div style={styles.welcomeBanner}>
          <div>
            <h1 style={styles.welcomeTitle}>Welcome back, {user.name}! 👋</h1>
            <p style={styles.welcomeSubtitle}>Manage your children's school fees from one place</p>
          </div>
          <div style={styles.welcomeDate}>
            <p style={styles.dateText}>{new Date().toDateString()}</p>
            <p style={styles.termText}>📅 Current Term: Term 1, 2026</p>
          </div>
        </div>

        {/* Stats */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>👧</div>
            <h3 style={styles.statNumber}>{students.length}</h3>
            <p style={styles.statLabel}>My Children</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>✅</div>
            <h3 style={{...styles.statNumber, color: '#4CAF50'}}>KES {totalPaid.toLocaleString()}</h3>
            <p style={styles.statLabel}>Total Paid</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>⚠️</div>
            <h3 style={{...styles.statNumber, color: '#f44336'}}>KES {totalBalance.toLocaleString()}</h3>
            <p style={styles.statLabel}>Outstanding Balance</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>🧾</div>
            <h3 style={styles.statNumber}>{completedPayments}</h3>
            <p style={styles.statLabel}>Completed Payments</p>
          </div>
        </div>

        {/* Students */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>👧 My Children</h2>
          {students.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={styles.emptyIcon}>👨‍👩‍👧</p>
              <p style={styles.emptyText}>No students found.</p>
              <p style={styles.emptySubtext}>Contact your school admin to link your children.</p>
            </div>
          ) : (
            <div style={styles.studentGrid}>
              {students.map((student) => {
                const progress = getPaymentProgress(student)
                const progressColor = getProgressColor(progress)
                return (
                  <div key={student._id} style={styles.studentCard}>
                    <div style={styles.studentHeader}>
                      <div style={styles.studentAvatar}>
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <h3 style={styles.studentName}>{student.name}</h3>
                        <p style={styles.studentGrade}>{student.grade}</p>
                        <p style={styles.studentAdm}>Adm: {student.admissionNumber}</p>
                      </div>
                      <div style={{
                        ...styles.balanceBadge,
                        backgroundColor: student.balance === 0 ? '#e8f5e9' : '#ffebee',
                        color: student.balance === 0 ? '#4CAF50' : '#f44336'
                      }}>
                        {student.balance === 0 ? '✅ Paid' : '⚠️ Balance Due'}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div style={styles.progressSection}>
                      <div style={styles.progressHeader}>
                        <span style={styles.progressLabel}>Fee Payment Progress</span>
                        <span style={{...styles.progressPercent, color: progressColor}}>{progress}%</span>
                      </div>
                      <div style={styles.progressBar}>
                        <div style={{
                          ...styles.progressFill,
                          width: `${progress}%`,
                          backgroundColor: progressColor
                        }}></div>
                      </div>
                    </div>

                    {/* Fee Breakdown */}
                    <div style={styles.feeBreakdown}>
                      <div style={styles.feeItem}>
                        <span style={styles.feeItemLabel}>Total Fees</span>
                        <span style={styles.feeItemValue}>KES {student.totalFees.toLocaleString()}</span>
                      </div>
                      <div style={styles.feeItem}>
                        <span style={styles.feeItemLabel}>Amount Paid</span>
                        <span style={{...styles.feeItemValue, color: '#4CAF50'}}>KES {student.paidFees.toLocaleString()}</span>
                      </div>
                      <div style={{...styles.feeItem, borderTop: '1px solid #eee', paddingTop: '8px', marginTop: '4px'}}>
                        <span style={{...styles.feeItemLabel, fontWeight: 'bold'}}>Balance</span>
                        <span style={{...styles.feeItemValue, color: '#f44336', fontWeight: 'bold'}}>KES {student.balance.toLocaleString()}</span>
                      </div>
                    </div>

                    {student.balance > 0 && (
                      <button
                        style={styles.payBtn}
                        onClick={() => {
                          setSelectedStudent(student)
                          setPayForm({...payForm, amount: student.balance.toString()})
                          setShowPayForm(true)
                        }}
                      >
                        📱 Pay via M-Pesa
                      </button>
                    )}
                    {student.balance === 0 && (
                      <div style={styles.paidBanner}>
                        ✅ All fees paid for this term!
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Payment Modal */}
        {showPayForm && selectedStudent && (
          <div style={styles.modalOverlay}>
            <div style={styles.modalCard}>
              <div style={styles.modalHeader}>
                <h3 style={styles.modalTitle}>📱 Pay School Fees</h3>
                <button style={styles.modalClose} onClick={() => setShowPayForm(false)}>✕</button>
              </div>

              <div style={styles.modalStudent}>
                <div style={styles.modalAvatar}>{selectedStudent.name.charAt(0)}</div>
                <div>
                  <p style={styles.modalStudentName}>{selectedStudent.name}</p>
                  <p style={styles.modalStudentGrade}>{selectedStudent.grade} • {selectedStudent.admissionNumber}</p>
                </div>
              </div>

              <div style={styles.modalBalance}>
                <p style={styles.modalBalanceLabel}>Outstanding Balance</p>
                <p style={styles.modalBalanceAmount}>KES {selectedStudent.balance.toLocaleString()}</p>
              </div>

              <div style={styles.paymentTypeButtons}>
                <button
                  style={payForm.paymentType === 'full' ? styles.typeButtonActive : styles.typeButton}
                  onClick={() => setPayForm({...payForm, paymentType: 'full', amount: selectedStudent.balance.toString()})}
                >
                  Pay Full Amount
                </button>
                <button
                  style={payForm.paymentType === 'partial' ? styles.typeButtonActive : styles.typeButton}
                  onClick={() => setPayForm({...payForm, paymentType: 'partial', amount: ''})}
                >
                  Pay Partial
                </button>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Select Term</label>
                <select
                  style={styles.input}
                  value={payForm.term}
                  onChange={e => setPayForm({...payForm, term: e.target.value})}
                >
                  <option value="Term 1">Term 1</option>
                  <option value="Term 2">Term 2</option>
                  <option value="Term 3">Term 3</option>
                </select>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>M-Pesa Phone Number</label>
                <input
                  style={styles.input}
                  placeholder="e.g. 254708374149"
                  value={payForm.phone}
                  onChange={e => setPayForm({...payForm, phone: e.target.value})}
                />
                <p style={styles.inputHint}>Format: 254XXXXXXXXX</p>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Amount (KES)</label>
                <input
                  style={styles.input}
                  placeholder="Enter amount"
                  type="number"
                  value={payForm.amount}
                  onChange={e => setPayForm({...payForm, amount: e.target.value})}
                />
              </div>

              {error && <p style={styles.modalError}>{error}</p>}

              <button
                style={paying ? styles.payingBtn : styles.submitBtn}
                onClick={handlePayment}
                disabled={paying}
              >
                {paying ? '⏳ Processing...' : '📱 Send M-Pesa Request'}
              </button>

              <p style={styles.modalNote}>
                📌 You will receive an M-Pesa prompt on your phone. Enter your PIN to complete payment.
              </p>
            </div>
          </div>
        )}

        {/* Payment History */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>🧾 Payment History</h2>
          {payments.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={styles.emptyIcon}>🧾</p>
              <p style={styles.emptyText}>No payments yet.</p>
            </div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHead}>
                  <th style={styles.th}>Student</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Term</th>
                  <th style={styles.th}>Phone</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => (
                  <tr key={i} style={styles.tableRow}>
                    <td style={styles.td}>{p.student?.name}</td>
                    <td style={styles.td}><strong>KES {p.amount?.toLocaleString()}</strong></td>
                    <td style={styles.td}>{p.term}</td>
                    <td style={styles.td}>{p.phone}</td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: p.status === 'completed' ? '#e8f5e9' : p.status === 'failed' ? '#ffebee' : '#fff3e0',
                        color: p.status === 'completed' ? '#4CAF50' : p.status === 'failed' ? '#f44336' : '#FF9800'
                      }}>
                        {p.status === 'completed' ? '✅ Completed' : p.status === 'failed' ? '❌ Failed' : '⏳ Pending'}
                      </span>
                    </td>
                    <td style={styles.td}>{new Date(p.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f8fafc' },
  content: { padding: '24px', maxWidth: '1200px', margin: '0 auto' },
  loadingScreen: { minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px' },
  loadingSpinner: { fontSize: '48px', animation: 'pulse 1s infinite' },
  successAlert: { display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#e8f5e9', color: '#2e7d32', padding: '16px', borderRadius: '8px', marginBottom: '16px' },
  errorAlert: { display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#ffebee', color: '#c62828', padding: '16px', borderRadius: '8px', marginBottom: '16px' },
  closeAlert: { marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' },
  welcomeBanner: { background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)', borderRadius: '16px', padding: '24px 32px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' },
  welcomeTitle: { fontSize: '24px', marginBottom: '4px' },
  welcomeSubtitle: { color: '#90caf9', fontSize: '14px' },
  welcomeDate: { textAlign: 'right' },
  dateText: { color: '#90caf9', fontSize: '14px' },
  termText: { color: 'white', fontSize: '14px', marginTop: '4px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
  statCard: { backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', textAlign: 'center' },
  statIcon: { fontSize: '28px', marginBottom: '8px' },
  statNumber: { fontSize: '24px', color: '#1a237e', margin: '0 0 4px', fontWeight: 'bold' },
  statLabel: { color: '#666', fontSize: '13px' },
  section: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: '24px' },
  sectionTitle: { color: '#1a237e', marginBottom: '20px', fontSize: '18px' },
  emptyState: { textAlign: 'center', padding: '40px' },
  emptyIcon: { fontSize: '48px', marginBottom: '8px' },
  emptyText: { color: '#333', fontSize: '16px', fontWeight: 'bold' },
  emptySubtext: { color: '#666', fontSize: '14px', marginTop: '4px' },
  studentGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' },
  studentCard: { backgroundColor: '#f8fafc', border: '1px solid #e8eaf6', borderRadius: '12px', padding: '20px' },
  studentHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' },
  studentAvatar: { width: '48px', height: '48px', backgroundColor: '#1a237e', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 'bold', flexShrink: 0 },
  studentName: { color: '#1a237e', fontSize: '16px', marginBottom: '2px' },
  studentGrade: { color: '#666', fontSize: '13px' },
  studentAdm: { color: '#999', fontSize: '12px' },
  balanceBadge: { marginLeft: 'auto', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', flexShrink: 0 },
  progressSection: { marginBottom: '16px' },
  progressHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '6px' },
  progressLabel: { color: '#666', fontSize: '13px' },
  progressPercent: { fontSize: '13px', fontWeight: 'bold' },
  progressBar: { backgroundColor: '#e0e0e0', borderRadius: '4px', height: '8px', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: '4px', transition: 'width 0.3s ease' },
  feeBreakdown: { backgroundColor: 'white', borderRadius: '8px', padding: '12px', marginBottom: '16px' },
  feeItem: { display: 'flex', justifyContent: 'space-between', padding: '4px 0' },
  feeItemLabel: { color: '#666', fontSize: '13px' },
  feeItemValue: { color: '#333', fontSize: '13px', fontWeight: '500' },
  payBtn: { width: '100%', padding: '12px', backgroundColor: '#1a237e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  paidBanner: { textAlign: 'center', padding: '10px', backgroundColor: '#e8f5e9', color: '#4CAF50', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px' },
  modalCard: { backgroundColor: 'white', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '440px', maxHeight: '90vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  modalTitle: { color: '#1a237e', fontSize: '18px' },
  modalClose: { background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#666' },
  modalStudent: { display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
  modalAvatar: { width: '40px', height: '40px', backgroundColor: '#1a237e', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' },
  modalStudentName: { color: '#1a237e', fontWeight: 'bold', fontSize: '14px' },
  modalStudentGrade: { color: '#666', fontSize: '12px' },
  modalBalance: { textAlign: 'center', backgroundColor: '#fff3e0', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
  modalBalanceLabel: { color: '#FF9800', fontSize: '12px', marginBottom: '4px' },
  modalBalanceAmount: { color: '#e65100', fontSize: '24px', fontWeight: 'bold' },
  paymentTypeButtons: { display: 'flex', gap: '8px', marginBottom: '16px' },
  typeButton: { flex: 1, padding: '10px', backgroundColor: '#f0f4f8', border: '2px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  typeButtonActive: { flex: 1, padding: '10px', backgroundColor: '#e8eaf6', border: '2px solid #1a237e', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', color: '#1a237e', fontWeight: 'bold' },
  inputGroup: { marginBottom: '16px' },
  inputLabel: { display: 'block', color: '#333', fontSize: '13px', fontWeight: '600', marginBottom: '6px' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box' },
  inputHint: { color: '#999', fontSize: '11px', marginTop: '4px' },
  modalError: { color: '#f44336', fontSize: '13px', marginBottom: '12px', textAlign: 'center' },
  submitBtn: { width: '100%', padding: '14px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px', marginBottom: '12px' },
  payingBtn: { width: '100%', padding: '14px', backgroundColor: '#aaa', color: 'white', border: 'none', borderRadius: '8px', cursor: 'not-allowed', fontWeight: 'bold', fontSize: '15px', marginBottom: '12px' },
  modalNote: { color: '#666', fontSize: '12px', textAlign: 'center', lineHeight: '1.5' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHead: { backgroundColor: '#f8fafc' },
  th: { padding: '12px 16px', textAlign: 'left', color: '#666', fontWeight: '600', fontSize: '13px', borderBottom: '1px solid #eee' },
  tableRow: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '14px 16px', color: '#333', fontSize: '14px' },
  badge: { padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' },
}

export default ParentDashboard