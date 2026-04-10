import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const CMS_NAV = [
  { label: 'Quizzes', path: '/cms/quizzes', icon: '📋' },
  { label: 'Question Bank', path: '/cms/questions', icon: '❓' },
]

const STUDENT_NAV = [
  { label: 'Dashboard', path: '/student/dashboard', icon: '🏠' },
]

export default function Sidebar({ role = 'cms_admin' }) {
  const nav = role === 'cms_admin' ? CMS_NAV : STUDENT_NAV

  return (
    <aside style={{
      position: 'fixed', top: 0, left: 0, bottom: 0,
      width: 'var(--sidebar-width)',
      background: 'var(--clr-surface)',
      borderRight: '1px solid var(--glass-border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 0',
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '0 20px 28px' }}>
        <div style={{
          fontSize: 20, fontWeight: 800,
          background: 'linear-gradient(135deg, var(--clr-primary-light), var(--clr-accent))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          ⚡ Sparkl
        </div>
        <div style={{ fontSize: 11, color: 'var(--clr-text-dim)', marginTop: 2, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          {role === 'cms_admin' ? 'CMS Portal' : 'Student Portal'}
        </div>
      </div>

      {/* Nav Links */}
      <nav style={{ flex: 1, padding: '0 12px' }}>
        {nav.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 4,
              fontSize: 14,
              fontWeight: 600,
              color: isActive ? '#fff' : 'var(--clr-text-muted)',
              background: isActive ? 'linear-gradient(135deg, var(--clr-primary), var(--clr-primary-dark))' : 'transparent',
              boxShadow: isActive ? '0 4px 12px rgba(108,99,255,0.3)' : 'none',
              transition: 'all 0.2s',
            })}
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
