import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import TopNav from '../../components/TopNav'
import { createQuiz } from '../../api'

export default function CMSCreateQuizStep1() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    duration_minutes: '',
    is_published: false,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.title || !form.duration_minutes) {
      setError('Title and duration are required.')
      return
    }
    setLoading(true)
    try {
      const { data } = await createQuiz({
        ...form,
        duration_minutes: parseInt(form.duration_minutes),
      })
      // Proceed to Step 2 with the new quiz ID
      navigate(`/cms/quizzes/${data.id}/questions`)
    } catch (err) {
      setError(err.response?.data?.title || err.response?.data?.detail || 'Failed to create quiz.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-shell">
      <Sidebar role="cms_admin" />
      <div className="main-content">
        <TopNav title="Create Quiz" />
        <div className="page-wrapper" style={{ maxWidth: 640 }}>

          {/* Step indicator */}
          <div className="step-indicator">
            <div className="step active">
              <div className="step-circle">1</div>
              <div className="step-label">Quiz Details</div>
            </div>
            <div className="step-line" />
            <div className="step">
              <div className="step-circle">2</div>
              <div className="step-label">Add Questions</div>
            </div>
          </div>

          <div className="card fade-in">
            <h3 style={{ fontWeight: 700, marginBottom: 6 }}>Step 1 — Quiz Details</h3>
            <p style={{ color: 'var(--clr-text-muted)', fontSize: 14, marginBottom: 24 }}>
              Set up the basic metadata for your quiz.
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="quiz-title">Quiz Title *</label>
                <input
                  id="quiz-title"
                  type="text"
                  className="form-input"
                  placeholder="e.g. JavaScript Fundamentals"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="quiz-description">Description</label>
                <textarea
                  id="quiz-description"
                  className="form-input"
                  placeholder="Optional description visible to students"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={3}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="quiz-duration">Duration (minutes) *</label>
                <input
                  id="quiz-duration"
                  type="number"
                  className="form-input"
                  placeholder="e.g. 30"
                  min={1}
                  max={480}
                  value={form.duration_minutes}
                  onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))}
                  required
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input
                  id="quiz-published"
                  type="checkbox"
                  style={{ width: 18, height: 18, accentColor: 'var(--clr-primary)', cursor: 'pointer' }}
                  checked={form.is_published}
                  onChange={e => setForm(f => ({ ...f, is_published: e.target.checked }))}
                />
                <label htmlFor="quiz-published" style={{ fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                  Publish immediately (visible to students)
                </label>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/cms/quizzes')}
                >
                  ← Cancel
                </button>
                <button
                  id="step1-next-btn"
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  {loading ? '⏳ Creating...' : 'Next: Add Questions →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
