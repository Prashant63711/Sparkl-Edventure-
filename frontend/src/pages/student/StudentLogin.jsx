import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { studentLogin } from '../../api'

export default function StudentLogin() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await studentLogin(form)
      login(data)
      navigate('/student/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Incorrect username/password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="auth-logo">
          <h1>⚡ Sparkl</h1>
          <p>Student Portal</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="student-username">Username</label>
            <input
              id="student-username"
              type="text"
              className="form-input"
              placeholder="Enter your username"
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="student-password">Password</label>
            <input
              id="student-password"
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
            />
          </div>

          <button
            type="submit"
            id="student-login-btn"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
          >
            {loading ? '⏳ Signing in...' : '🎓 Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--clr-text-dim)' }}>
          New student?{' '}
          <Link to="/student/register" style={{ color: 'var(--clr-primary-light)', fontWeight: 600 }}>
            Create Account →
          </Link>
        </p>

        <p style={{ textAlign: 'center', marginTop: 8, fontSize: 13, color: 'var(--clr-text-dim)' }}>
          <Link to="/cms/login" style={{ color: 'var(--clr-text-dim)' }}>Admin? CMS Login</Link>
        </p>
      </div>
    </div>
  )
}
