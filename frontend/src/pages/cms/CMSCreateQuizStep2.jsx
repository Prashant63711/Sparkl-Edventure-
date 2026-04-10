import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import TopNav from '../../components/TopNav'
import Loader from '../../components/Loader'
import { getQuiz, getQuizMappings, bulkSaveMappings } from '../../api'

const emptyRow = () => ({ order: '', question_id: '', marks: '' })

export default function CMSCreateQuizStep2() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [quiz, setQuiz] = useState(null)
  const [rows, setRows] = useState([emptyRow()])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const [qRes, mRes] = await Promise.all([getQuiz(id), getQuizMappings(id)])
        setQuiz(qRes.data)
        const existing = mRes.data.mappings
        if (existing.length > 0) {
          setRows(existing.map(m => ({
            order: String(m.order),
            question_id: String(m.question_id),
            marks: String(m.marks),
          })))
        }
      } catch {
        setError('Failed to load quiz data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const updateRow = (i, field, val) => {
    setRows(r => r.map((row, idx) => idx === i ? { ...row, [field]: val } : row))
  }

  const addRow = () => setRows(r => [...r, emptyRow()])

  const removeRow = (i) => {
    if (rows.length === 1) return
    setRows(r => r.filter((_, idx) => idx !== i))
  }

  const handleSave = async () => {
    setError('')
    setSuccess('')

    const mappings = rows.map(r => ({
      order: parseInt(r.order),
      question_id: parseInt(r.question_id),
      marks: parseFloat(r.marks),
    }))

    const invalid = mappings.some(m => isNaN(m.order) || isNaN(m.question_id) || isNaN(m.marks))
    if (invalid) {
      setError('Please fill in all fields correctly (Order, #QID, Marks must be numbers).')
      return
    }

    setSaving(true)
    try {
      await bulkSaveMappings(id, { mappings })
      setSuccess('Questions saved successfully!')
    } catch (err) {
      const d = err.response?.data
      setError(
        d?.mappings
          ? (Array.isArray(d.mappings) ? d.mappings.join(' ') : JSON.stringify(d.mappings))
          : d?.error || 'Failed to save mappings.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) return (
    <div className="app-shell">
      <Sidebar role="cms_admin" />
      <div className="main-content"><TopNav title="Add Questions" /><Loader /></div>
    </div>
  )

  return (
    <div className="app-shell">
      <Sidebar role="cms_admin" />
      <div className="main-content">
        <TopNav title="Add Questions" />
        <div className="page-wrapper" style={{ maxWidth: 860 }}>

          {/* Step indicator */}
          <div className="step-indicator">
            <div className="step done">
              <div className="step-circle">✓</div>
              <div className="step-label">Quiz Details</div>
            </div>
            <div className="step-line" style={{ background: 'var(--clr-primary)' }} />
            <div className="step active">
              <div className="step-circle">2</div>
              <div className="step-label">Add Questions</div>
            </div>
          </div>

          <div className="card fade-in">
            <div style={{ marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700 }}>Step 2 — Map Questions</h3>
              <p style={{ color: 'var(--clr-text-muted)', fontSize: 14, marginTop: 4 }}>
                Quiz: <strong>{quiz?.title}</strong> · Duration: {quiz?.duration_minutes} min
              </p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">✓ {success}</div>}

            {/* Grid header */}
            <div className="mapping-grid">
              <div className="mapping-grid-header">
                <div>Order</div>
                <div>#QID (Question ID)</div>
                <div>Marks</div>
                <div>Actions</div>
              </div>

              {rows.map((row, i) => (
                <div className="mapping-row" key={i}>
                  <div>
                    <input
                      id={`order-${i}`}
                      type="number"
                      className="mapping-input"
                      placeholder="1"
                      min={1}
                      value={row.order}
                      onChange={e => updateRow(i, 'order', e.target.value)}
                    />
                  </div>
                  <div>
                    <input
                      id={`qid-${i}`}
                      type="number"
                      className="mapping-input"
                      placeholder="e.g. 42"
                      min={1}
                      value={row.question_id}
                      onChange={e => updateRow(i, 'question_id', e.target.value)}
                    />
                  </div>
                  <div>
                    <input
                      id={`marks-${i}`}
                      type="number"
                      className="mapping-input"
                      placeholder="1"
                      min={0}
                      step={0.5}
                      value={row.marks}
                      onChange={e => updateRow(i, 'marks', e.target.value)}
                    />
                  </div>
                  <div>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => removeRow(i)}
                      disabled={rows.length === 1}
                      title="Remove row"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals row */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginTop: 16, padding: '10px 14px',
              background: 'rgba(108,99,255,0.06)', borderRadius: 'var(--radius-sm)',
              fontSize: 13, color: 'var(--clr-text-muted)',
            }}>
              <span>{rows.length} question{rows.length !== 1 ? 's' : ''}</span>
              <span>
                Total marks: <strong style={{ color: 'var(--clr-text)' }}>
                  {rows.reduce((sum, r) => sum + (parseFloat(r.marks) || 0), 0).toFixed(2)}
                </strong>
              </span>
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 20, justifyContent: 'space-between' }}>
              <button
                id="add-row-btn"
                className="btn btn-secondary"
                onClick={addRow}
              >
                ＋ Add Row
              </button>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate('/cms/quizzes')}
                >
                  ← Back to Quizzes
                </button>
                <button
                  id="save-mappings-btn"
                  className="btn btn-primary"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? '⏳ Saving...' : '💾 Save Questions'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
