import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { studentRegister } from '../../api'

export default function StudentRegister() {
  const [form, setForm] = useState({ username: '', email: '', full_name: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      const { data } = await studentRegister(form)
      login(data)
      navigate('/student/dashboard')
    } catch (err) {
      setErrors(err.response?.data || { non_field_error: 'Registration failed.' })
    } finally {
      setLoading(false)
    }
  }

  const field = (key, label, type = 'text', placeholder = '') => (
    <div className="form-group">
      <label className="form-label" htmlFor={`reg-${key}`}>{label}</label>
      <input
        id={`reg-${key}`}
        type={type}
        className="form-input"
        placeholder={placeholder}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        required
      />
      {errors[key] && <div className="form-error">{errors[key]}</div>}
    </div>
  )

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        <div className="auth-logo">
          <h1>⚡ Sparkl</h1>
          <p>Create Student Account</p>
        </div>

        {errors.non_field_error && <div className="alert alert-error">{errors.non_field_error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {field('full_name', 'Full Name', 'text', 'Your full name')}
          {field('username', 'Username', 'text', 'Choose a username')}
          {field('email', 'Email', 'email', 'your@email.com')}
          {field('password', 'Password', 'password', 'Min 6 characters')}

          <button
            type="submit"
            id="student-register-btn"
            className="btn btn-primary btn-lg"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
          >
            {loading ? '⏳ Creating Account...' : '🎓 Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--clr-text-dim)' }}>
          Already registered?{' '}
          <Link to="/student/login" style={{ color: 'var(--clr-primary-light)', fontWeight: 600 }}>
            Sign In →
          </Link>
        </p>
      </div>
    </div>
  )
}
