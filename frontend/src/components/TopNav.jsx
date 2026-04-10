import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function TopNav({ title = '' }) {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    const isStudent = auth?.role === 'student'
    navigate(isStudent ? '/student/login' : '/cms/login')
  }

  return (
    <header style={{
      position: 'fixed',
      top: 0,
      left: 'var(--sidebar-width)',
      right: 0,
      height: 'var(--topnav-height)',
      background: 'rgba(15,15,26,0.85)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--glass-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 32px',
      zIndex: 99,
    }}>
      <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--clr-text)' }}>
        {title}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '7px 14px',
          background: 'var(--glass-bg)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-md)',
        }}>
          <div style={{
            width: 28, height: 28,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--clr-primary), var(--clr-primary-dark))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, color: '#fff',
          }}>
            {auth?.user?.full_name?.[0]?.toUpperCase() || 'U'}
          </div>
          <span style={{ fontSize: 14, fontWeight: 600 }}>
            Hi, {auth?.user?.full_name?.split(' ')[0] || 'User'}
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="btn btn-secondary btn-sm"
          style={{ gap: 6 }}
        >
          🚪 Logout
        </button>
      </div>
    </header>
  )
}
