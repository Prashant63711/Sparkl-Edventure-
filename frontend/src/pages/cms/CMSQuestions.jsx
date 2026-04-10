import { useEffect, useState } from 'react'
import Sidebar from '../../components/Sidebar'
import TopNav from '../../components/TopNav'
import Loader from '../../components/Loader'
import { getQuestions, createQuestion, updateQuestion, deleteQuestion } from '../../api'

const emptyForm = { question_text: '', options: { A: '', B: '', C: '', D: '' }, correct_option: 'A', solution_text: '', default_marks: '1' }

export default function CMSQuestions() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await getQuestions()
      setQuestions(data.results)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setForm(emptyForm)
    setEditing(null)
    setError('')
    setShowForm(true)
  }

  const openEdit = (q) => {
    setForm({
      question_text: q.question_text,
      options: { ...q.options },
      correct_option: q.correct_option,
      solution_text: q.solution_text || '',
      default_marks: String(q.default_marks),
    })
    setEditing(q.id)
    setError('')
    setShowForm(true)
  }

  const handleSave = async () => {
    setError('')
    setSaving(true)
    try {
      const payload = { ...form, default_marks: parseFloat(form.default_marks) }
      if (editing) {
        await updateQuestion(editing, payload)
      } else {
        await createQuestion(payload)
      }
      setShowForm(false)
      load()
    } catch (err) {
      const d = err.response?.data
      setError(d?.question_text || d?.options || d?.detail || JSON.stringify(d) || 'Failed to save.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return
    await deleteQuestion(id)
    setQuestions(q => q.filter(x => x.id !== id))
  }

  return (
    <div className="app-shell">
      <Sidebar role="cms_admin" />
      <div className="main-content">
        <TopNav title="Question Bank" />
        <div className="page-wrapper">
          <div className="page-header">
            <div>
              <h2>Question Bank</h2>
              <p>{questions.length} question{questions.length !== 1 ? 's' : ''}</p>
            </div>
            <button id="create-question-btn" className="btn btn-primary" onClick={openCreate}>
              ＋ Add Question
            </button>
          </div>

          {/* Form Modal */}
          {showForm && (
            <div style={{
              position: 'fixed', inset: 0, zIndex: 200,
              background: 'rgba(0,0,0,0.7)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', padding: 24,
            }}>
              <div className="card fade-in" style={{ width: '100%', maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }}>
                <h3 style={{ fontWeight: 700, marginBottom: 20 }}>
                  {editing ? 'Edit Question' : 'Create Question'}
                </h3>

                {error && <div className="alert alert-error">{String(error)}</div>}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Question Text *</label>
                    <textarea
                      className="form-input"
                      rows={3}
                      placeholder="Enter the question..."
                      value={form.question_text}
                      onChange={e => setForm(f => ({ ...f, question_text: e.target.value }))}
                      style={{ resize: 'vertical' }}
                    />
                  </div>

                  {['A', 'B', 'C', 'D'].map(opt => (
                    <div className="form-group" key={opt}>
                      <label className="form-label">Option {opt} *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder={`Option ${opt}`}
                        value={form.options[opt]}
                        onChange={e => setForm(f => ({ ...f, options: { ...f.options, [opt]: e.target.value } }))}
                      />
                    </div>
                  ))}

                  <div className="form-group">
                    <label className="form-label">Correct Option *</label>
                    <select
                      className="form-input"
                      value={form.correct_option}
                      onChange={e => setForm(f => ({ ...f, correct_option: e.target.value }))}
                    >
                      {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Default Marks</label>
                    <input
                      type="number"
                      className="form-input"
                      min={0} step={0.5}
                      value={form.default_marks}
                      onChange={e => setForm(f => ({ ...f, default_marks: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Solution / Explanation</label>
                    <textarea
                      className="form-input"
                      rows={2}
                      placeholder="Optional explanation shown after quiz ends"
                      value={form.solution_text}
                      onChange={e => setForm(f => ({ ...f, solution_text: e.target.value }))}
                      style={{ resize: 'vertical' }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                    <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                    <button
                      id="save-question-btn"
                      className="btn btn-primary"
                      disabled={saving}
                      onClick={handleSave}
                      style={{ flex: 1, justifyContent: 'center' }}
                    >
                      {saving ? '⏳ Saving...' : '💾 Save Question'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="card fade-in" style={{ padding: 0, overflow: 'hidden' }}>
            {loading ? (
              <Loader text="Loading questions..." />
            ) : questions.length === 0 ? (
              <div style={{ padding: 48, textAlign: 'center', color: 'var(--clr-text-muted)' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>❓</div>
                <p style={{ fontWeight: 600 }}>No questions yet</p>
              </div>
            ) : (
              <table className="sparkl-table">
                <thead>
                  <tr>
                    <th>#ID</th>
                    <th>Question</th>
                    <th>Correct</th>
                    <th>Marks</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map(q => (
                    <tr key={q.id}>
                      <td style={{ color: 'var(--clr-text-dim)', fontSize: 13 }}>#{q.id}</td>
                      <td style={{ maxWidth: 420 }}>
                        <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {q.question_text}
                        </span>
                      </td>
                      <td><span className="badge badge-info">{q.correct_option}</span></td>
                      <td>{q.default_marks}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(q)}>✎ Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(q.id)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
