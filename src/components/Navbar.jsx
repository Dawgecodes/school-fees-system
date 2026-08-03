import { useNavigate } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  return (
    <nav style={styles.nav}>
      <h2 style={styles.logo}>🏫 SchoolPay</h2>
      <div style={styles.right}>
        <span style={styles.welcome}>👤 {user.name}</span>
        <span style={styles.role}>{user.role}</span>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    backgroundColor: '#1a237e',
    padding: '16px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    color: '#fff',
    fontSize: '20px',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  welcome: {
    color: 'white',
    fontSize: '14px',
  },
  role: {
    color: '#90caf9',
    fontSize: '12px',
    backgroundColor: '#283593',
    padding: '4px 8px',
    borderRadius: '12px',
    textTransform: 'capitalize',
  },
  logoutBtn: {
    padding: '8px 16px',
    backgroundColor: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
  }
}

export default Navbar