import { useNavigate } from 'react-router-dom'

function Landing() {
  const navigate = useNavigate()

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <nav style={styles.nav}>
        <div style={styles.navLogo}>
          <span style={styles.logoIcon}>🏫</span>
          <span style={styles.logoText}>SchoolPay</span>
        </div>
        <div style={styles.navButtons}>
          <button style={styles.navLogin} onClick={() => navigate('/login')}>Login</button>
          <button style={styles.navRegister} onClick={() => navigate('/register')}>Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.heroBadge}>🇰🇪 Kenya's #1 School Fees Platform</div>
        <h1 style={styles.heroTitle}>Pay School Fees <br />
          <span style={styles.heroHighlight}>Instantly via M-Pesa</span>
        </h1>
        <p style={styles.heroSubtitle}>
          No queues. No cash. No stress. Pay your child's school fees
          from anywhere in seconds using M-Pesa.
        </p>
        <div style={styles.heroButtons}>
          <button style={styles.primaryBtn} onClick={() => navigate('/register')}>
            🚀 Start Paying Now
          </button>
          <button style={styles.secondaryBtn} onClick={() => navigate('/login')}>
            Login to Portal
          </button>
        </div>
        <div style={styles.heroStats}>
          <div style={styles.heroStat}>
            <h3 style={styles.heroStatNumber}>500+</h3>
            <p style={styles.heroStatLabel}>Schools</p>
          </div>
          <div style={styles.heroStat}>
            <h3 style={styles.heroStatNumber}>10K+</h3>
            <p style={styles.heroStatLabel}>Parents</p>
          </div>
          <div style={styles.heroStat}>
            <h3 style={styles.heroStatNumber}>KES 50M+</h3>
            <p style={styles.heroStatLabel}>Collected</p>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div style={styles.howItWorks}>
        <h2 style={styles.sectionTitle}>How It Works</h2>
        <div style={styles.steps}>
          <div style={styles.step}>
            <div style={styles.stepNumber}>1</div>
            <h3 style={styles.stepTitle}>Register</h3>
            <p style={styles.stepDesc}>Create your parent account in 30 seconds</p>
          </div>
          <div style={styles.stepArrow}>→</div>
          <div style={styles.step}>
            <div style={styles.stepNumber}>2</div>
            <h3 style={styles.stepTitle}>Select Child</h3>
            <p style={styles.stepDesc}>View your child's fee balance and due dates</p>
          </div>
          <div style={styles.stepArrow}>→</div>
          <div style={styles.step}>
            <div style={styles.stepNumber}>3</div>
            <h3 style={styles.stepTitle}>Pay via M-Pesa</h3>
            <p style={styles.stepDesc}>Enter amount and confirm with M-Pesa PIN</p>
          </div>
          <div style={styles.stepArrow}>→</div>
          <div style={styles.step}>
            <div style={styles.stepNumber}>4</div>
            <h3 style={styles.stepTitle}>Get Receipt</h3>
            <p style={styles.stepDesc}>Instant receipt sent to your phone</p>
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={styles.features}>
        <h2 style={styles.sectionTitle}>Why Schools Love SchoolPay</h2>
        <div style={styles.featureGrid}>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>📱</div>
            <h3 style={styles.featureTitle}>M-Pesa Integration</h3>
            <p style={styles.featureDesc}>Pay instantly via M-Pesa STK Push. No app needed.</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>📊</div>
            <h3 style={styles.featureTitle}>Real-time Reports</h3>
            <p style={styles.featureDesc}>School admins see payments as they happen.</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🧾</div>
            <h3 style={styles.featureTitle}>Auto Receipts</h3>
            <p style={styles.featureDesc}>Parents get instant payment receipts.</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>🔒</div>
            <h3 style={styles.featureTitle}>Secure & Safe</h3>
            <p style={styles.featureDesc}>Bank-level security for all transactions.</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>👨‍👩‍👧</div>
            <h3 style={styles.featureTitle}>Multi-child Support</h3>
            <p style={styles.featureDesc}>Manage fees for all your children in one place.</p>
          </div>
          <div style={styles.featureCard}>
            <div style={styles.featureIcon}>📅</div>
            <h3 style={styles.featureTitle}>Payment Reminders</h3>
            <p style={styles.featureDesc}>Never miss a fee deadline again.</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <p style={styles.footerText}>🏫 SchoolPay © 2026 — Made in Kenya 🇰🇪</p>
      </div>
    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f8fafc' },
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 40px', backgroundColor: 'white', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' },
  navLogo: { display: 'flex', alignItems: 'center', gap: '8px' },
  logoIcon: { fontSize: '24px' },
  logoText: { fontSize: '20px', fontWeight: 'bold', color: '#1a237e' },
  navButtons: { display: 'flex', gap: '12px' },
  navLogin: { padding: '8px 20px', backgroundColor: 'transparent', border: '2px solid #1a237e', color: '#1a237e', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  navRegister: { padding: '8px 20px', backgroundColor: '#1a237e', border: 'none', color: 'white', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  hero: { textAlign: 'center', padding: '80px 24px', background: 'linear-gradient(135deg, #1a237e 0%, #283593 100%)', color: 'white' },
  heroBadge: { display: 'inline-block', backgroundColor: 'rgba(255,255,255,0.2)', padding: '6px 16px', borderRadius: '20px', fontSize: '14px', marginBottom: '24px' },
  heroTitle: { fontSize: '52px', fontWeight: 'bold', marginBottom: '16px', lineHeight: '1.2' },
  heroHighlight: { color: '#4CAF50' },
  heroSubtitle: { fontSize: '18px', color: '#90caf9', maxWidth: '600px', margin: '0 auto 40px', lineHeight: '1.6' },
  heroButtons: { display: 'flex', gap: '16px', justifyContent: 'center', marginBottom: '60px' },
  primaryBtn: { padding: '16px 40px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  secondaryBtn: { padding: '16px 40px', backgroundColor: 'transparent', color: 'white', border: '2px solid white', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' },
  heroStats: { display: 'flex', gap: '48px', justifyContent: 'center' },
  heroStat: { textAlign: 'center' },
  heroStatNumber: { fontSize: '32px', fontWeight: 'bold', color: '#4CAF50', margin: '0 0 4px' },
  heroStatLabel: { color: '#90caf9', fontSize: '14px' },
  howItWorks: { padding: '80px 40px', backgroundColor: 'white' },
  sectionTitle: { textAlign: 'center', fontSize: '32px', color: '#1a237e', marginBottom: '48px' },
  steps: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' },
  step: { textAlign: 'center', maxWidth: '160px' },
  stepNumber: { width: '48px', height: '48px', backgroundColor: '#1a237e', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 'bold', margin: '0 auto 12px' },
  stepTitle: { color: '#1a237e', marginBottom: '8px' },
  stepDesc: { color: '#666', fontSize: '14px', lineHeight: '1.5' },
  stepArrow: { fontSize: '24px', color: '#1a237e', fontWeight: 'bold' },
  features: { padding: '80px 40px', backgroundColor: '#f8fafc' },
  featureGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', maxWidth: '900px', margin: '0 auto' },
  featureCard: { backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', textAlign: 'center' },
  featureIcon: { fontSize: '40px', marginBottom: '12px' },
  featureTitle: { color: '#1a237e', marginBottom: '8px' },
  featureDesc: { color: '#666', fontSize: '14px', lineHeight: '1.5' },
  footer: { backgroundColor: '#1a237e', padding: '24px', textAlign: 'center' },
  footerText: { color: '#90caf9', fontSize: '14px' },
}

export default Landing