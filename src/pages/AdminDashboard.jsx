import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import Navbar from '../components/Navbar'

const API = 'http://localhost:5000/api'

function AdminDashboard() {
  const navigate = useNavigate()
  const [students, setStudents] = useState([])
  const [payments, setPayments] = useState([])
  const [feeStructures, setFeeStructures] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [showAddStudent, setShowAddStudent] = useState(false)
  const [showAddFee, setShowAddFee] = useState(false)

  const [studentForm, setStudentForm] = useState({
    name: '', admissionNumber: '', grade: '', parentEmail: ''
  })
  const [feeForm, setFeeForm] = useState({
    grade: '', term: '', year: '', tuitionFee: '', activityFee: '', examFee: ''
  })

  const token = localStorage.getItem('token')
  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [studentsRes, paymentsRes, feesRes] = await Promise.all([
        axios.get(`${API}/students/all`, { headers }),
        axios.get(`${API}/payments/all`, { headers }),
        axios.get(`${API}/fees/all`, { headers }),
      ])
      setStudents(studentsRes.data)
      setPayments(paymentsRes.data)
      setFeeStructures(feesRes.data)
    } catch (err) {
      setError('Failed to load data')
    }
    setLoading(false)
  }

  const handleAddStudent = async () => {
    try {
      await axios.post(`${API}/students/add`, studentForm, { headers })
      setMessage('✅ Student added successfully!')
      setShowAddStudent(false)
      setStudentForm({ name: '', admissionNumber: '', grade: '', parentEmail: '' })
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add student')
    }
  }

  const handleAddFee = async () => {
    try {
      await axios.post(`${API}/fees/create`, feeForm, { headers })
      setMessage('✅ Fee structure created!')
      setShowAddFee(false)
      setFeeForm({ grade: '', term: '', year: '', tuitionFee: '', activityFee: '', examFee: '' })
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create fee structure')
    }
  }

  const sendBulkReminders = async () => {
    try {
      const res = await axios.post(`${API}/sms/bulk-reminder`, {}, { headers })
      setMessage(res.data.message)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reminders')
    }
  }

  const downloadReport = async (type) => {
    try {
      setMessage('⏳ Generating report...')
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
      window.URL.revokeObjectURL(url)
      setMessage('✅ Report downloaded successfully!')
    } catch (err) {
      setError('Failed to download report. Try again.')
    }
  }

  const totalRevenue = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0)

  const pendingPayments = payments.filter(p => p.status === 'pending').length
  const fullyPaid = students.filter(s => s.balance === 0).length
  const outstanding = students.filter(s => s.balance > 0).length

  if (loading) return <div style={styles.loading}>Loading...</div>

  return (
    <div style={styles.container}>
      <Navbar />
      <div style={styles.content}>
        {message && (
          <div style={styles.successAlert}>
            <p>{message}</p>
            <button onClick={() => setMessage('')} style={styles.closeAlert}>✕</button>
          </div>
        )}
        {error && (
          <div style={styles.errorAlert}>
            <p>{error}</p>
            <button onClick={() => setError('')} style={styles.closeAlert}>✕</button>
          </div>
        )}

        {/* Welcome Banner */}
        <div style={styles.welcomeBanner}>
          <div>
            <h1 style={styles.welcomeTitle}>⚙️ Admin Dashboard</h1>
            <p style={styles.welcomeSubtitle}>Manage students, fees and payments</p>
          </div>
          <div style={styles.welcomeDate}>
            <p style={styles.dateText}>{new Date().toDateString()}</p>
            <p style={styles.termText}>📅 Term 1, 2026</p>
          </div>
        </div>

        {/* Stats */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>👧</div>
            <h3 style={styles.statNumber}>{students.length}</h3>
            <p style={styles.statLabel}>Total Students</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>💰</div>
            <h3 style={{...styles.statNumber, color: '#4CAF50'}}>KES {totalRevenue.toLocaleString()}</h3>
            <p style={styles.statLabel}>Total Revenue</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>✅</div>
            <h3 style={{...styles.statNumber, color: '#4CAF50'}}>{fullyPaid}</h3>
            <p style={styles.statLabel}>Fully Paid</p>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statIcon}>⚠️</div>
            <h3 style={{...styles.statNumber, color: '#f44336'}}>{outstanding}</h3>
            <p style={styles.statLabel}>Outstanding</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={styles.actionsGrid}>
          <button style={styles.actionBtn} onClick={() => setShowAddStudent(true)}>
            ➕ Add Student
          </button>
          <button style={styles.actionBtn2} onClick={() => setShowAddFee(true)}>
            💰 Add Fee Structure
          </button>
          <button style={styles.actionBtn3} onClick={fetchData}>
            🔄 Refresh Data
          </button>
          <button style={styles.actionBtn4} onClick={sendBulkReminders}>
            📢 Send Reminders
          </button>
          <button style={styles.actionBtn5} onClick={() => downloadReport('payment-report')}>
            📄 Payment Report
          </button>
          <button style={styles.actionBtn5} onClick={() => downloadReport('balance-report')}>
            📊 Balance Report
          </button>
        </div>

        {/* Add Student Form */}
        {showAddStudent && (
          <div style={styles.modal}>
            <div style={styles.modalCard}>
              <div style={styles.modalHeader}>
                <h3 style={styles.modalTitle}>➕ Add New Student</h3>
                <button style={styles.modalClose} onClick={() => setShowAddStudent(false)}>✕</button>
              </div>
              <input style={styles.input} placeholder="Student Full Name"
                value={studentForm.name}
                onChange={e => setStudentForm({...studentForm, name: e.target.value})} />
              <input style={styles.input} placeholder="Admission Number (e.g. ADM001)"
                value={studentForm.admissionNumber}
                onChange={e => setStudentForm({...studentForm, admissionNumber: e.target.value})} />
              <input style={styles.input} placeholder="Grade (e.g. Grade 1)"
                value={studentForm.grade}
                onChange={e => setStudentForm({...studentForm, grade: e.target.value})} />
              <input style={styles.input} placeholder="Parent Email Address"
                value={studentForm.parentEmail}
                onChange={e => setStudentForm({...studentForm, parentEmail: e.target.value})} />
              <div style={styles.modalButtons}>
                <button style={styles.submitBtn} onClick={handleAddStudent}>Add Student</button>
                <button style={styles.cancelBtn} onClick={() => setShowAddStudent(false)}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Add Fee Structure Form */}
        {showAddFee && (
          <div style={styles.modal}>
            <div style={styles.modalCard}>
              <div style={styles.modalHeader}>
                <h3 style={styles.modalTitle}>💰 Add Fee Structure</h3>
                <button style={styles.modalClose} onClick={() => setShowAddFee(false)}>✕</button>
              </div>
              <input style={styles.input} placeholder="Grade (e.g. Grade 1)"
                value={feeForm.grade}
                onChange={e => setFeeForm({...feeForm, grade: e.target.value})} />
              <select style={styles.input}
                value={feeForm.term}
                onChange={e => setFeeForm({...feeForm, term: e.target.value})}>
                <option value="">Select Term</option>
                <option value="Term 1">Term 1</option>
                <option value="Term 2">Term 2</option>
                <option value="Term 3">Term 3</option>
              </select>
              <input style={styles.input} placeholder="Year (e.g. 2026)" type="number"
                value={feeForm.year}
                onChange={e => setFeeForm({...feeForm, year: e.target.value})} />
              <input style={styles.input} placeholder="Tuition Fee (KES)" type="number"
                value={feeForm.tuitionFee}
                onChange={e => setFeeForm({...feeForm, tuitionFee: e.target.value})} />
              <input style={styles.input} placeholder="Activity Fee (KES)" type="number"
                value={feeForm.activityFee}
                onChange={e => setFeeForm({...feeForm, activityFee: e.target.value})} />
              <input style={styles.input} placeholder="Exam Fee (KES)" type="number"
                value={feeForm.examFee}
                onChange={e => setFeeForm({...feeForm, examFee: e.target.value})} />
              <div style={styles.modalButtons}>
                <button style={styles.submitBtn} onClick={handleAddFee}>Create</button>
                <button style={styles.cancelBtn} onClick={() => setShowAddFee(false)}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Fee Structures */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>💰 Fee Structures</h2>
          {feeStructures.length === 0 ? (
            <p style={styles.empty}>No fee structures yet. Add one above.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHead}>
                  <th style={styles.th}>Grade</th>
                  <th style={styles.th}>Term</th>
                  <th style={styles.th}>Year</th>
                  <th style={styles.th}>Tuition</th>
                  <th style={styles.th}>Activity</th>
                  <th style={styles.th}>Exam</th>
                  <th style={styles.th}>Total</th>
                </tr>
              </thead>
              <tbody>
                {feeStructures.map((f, i) => (
                  <tr key={i} style={styles.tableRow}>
                    <td style={styles.td}>{f.grade}</td>
                    <td style={styles.td}>{f.term}</td>
                    <td style={styles.td}>{f.year}</td>
                    <td style={styles.td}>KES {f.tuitionFee?.toLocaleString()}</td>
                    <td style={styles.td}>KES {f.activityFee?.toLocaleString()}</td>
                    <td style={styles.td}>KES {f.examFee?.toLocaleString()}</td>
                    <td style={styles.td}><strong style={{color: '#1a237e'}}>KES {f.totalFee?.toLocaleString()}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Students */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>👧 All Students</h2>
          {students.length === 0 ? (
            <p style={styles.empty}>No students yet. Add one above.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHead}>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>Adm No.</th>
                  <th style={styles.th}>Grade</th>
                  <th style={styles.th}>Parent</th>
                  <th style={styles.th}>Total Fees</th>
                  <th style={styles.th}>Paid</th>
                  <th style={styles.th}>Balance</th>
                  <th style={styles.th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <tr key={i} style={styles.tableRow}>
                    <td style={styles.td}><strong>{s.name}</strong></td>
                    <td style={styles.td}>{s.admissionNumber}</td>
                    <td style={styles.td}>{s.grade}</td>
                    <td style={styles.td}>{s.parent?.name}</td>
                    <td style={styles.td}>KES {s.totalFees?.toLocaleString()}</td>
                    <td style={styles.td}>
                      <span style={{color: '#4CAF50', fontWeight: 'bold'}}>
                        KES {s.paidFees?.toLocaleString()}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={{color: '#f44336', fontWeight: 'bold'}}>
                        KES {s.balance?.toLocaleString()}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        backgroundColor: s.balance === 0 ? '#e8f5e9' : '#ffebee',
                        color: s.balance === 0 ? '#4CAF50' : '#f44336'
                      }}>
                        {s.balance === 0 ? '✅ Paid' : '⚠️ Owing'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Payments */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>💳 All Payments</h2>
          {payments.length === 0 ? (
            <p style={styles.empty}>No payments yet.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHead}>
                  <th style={styles.th}>Student</th>
                  <th style={styles.th}>Parent</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Term</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => (
                  <tr key={i} style={styles.tableRow}>
                    <td style={styles.td}>{p.student?.name}</td>
                    <td style={styles.td}>{p.parent?.name}</td>
                    <td style={styles.td}><strong>KES {p.amount?.toLocaleString()}</strong></td>
                    <td style={styles.td}>{p.term}</td>
                    <td style={styles.td}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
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
  loading: { textAlign: 'center', padding: '40px', fontSize: '18px' },
  successAlert: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#e8f5e9', color: '#2e7d32', padding: '16px', borderRadius: '8px', marginBottom: '16px' },
  errorAlert: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffebee', color: '#c62828', padding: '16px', borderRadius: '8px', marginBottom: '16px' },
  closeAlert: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' },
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
  actionsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' },
  actionBtn: { padding: '14px 24px', backgroundColor: '#1a237e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  actionBtn2: { padding: '14px 24px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  actionBtn3: { padding: '14px 24px', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  actionBtn4: { padding: '14px 24px', backgroundColor: '#9C27B0', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  actionBtn5: { padding: '14px 24px', backgroundColor: '#00897B', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' },
  modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalCard: { backgroundColor: 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '400px' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  modalTitle: { color: '#1a237e' },
  modalClose: { background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#666' },
  input: { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', marginBottom: '12px', boxSizing: 'border-box' },
  modalButtons: { display: 'flex', gap: '12px' },
  submitBtn: { flex: 1, padding: '12px', backgroundColor: '#1a237e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  cancelBtn: { flex: 1, padding: '12px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  section: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', marginBottom: '24px' },
  sectionTitle: { color: '#1a237e', marginBottom: '16px', fontSize: '18px' },
  empty: { color: '#666', textAlign: 'center', padding: '20px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHead: { backgroundColor: '#f8fafc' },
  th: { padding: '12px 16px', textAlign: 'left', color: '#666', fontWeight: '600', fontSize: '13px', borderBottom: '1px solid #eee' },
  tableRow: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '14px 16px', color: '#333', fontSize: '14px' },
  badge: { padding: '4px 12px', borderRadius: '20px', color: 'white', fontSize: '12px', fontWeight: 'bold' },
}

export default AdminDashboard