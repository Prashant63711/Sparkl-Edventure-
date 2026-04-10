import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import TopNav from '../../components/TopNav'
import Loader from '../../components/Loader'
import { getQuizzes, deleteQuiz } from '../../api'

export default function CMSQuizList() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)
  const navigate = useNavigate()

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await getQuizzes()
      setQuizzes(data.results)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quiz? This cannot be undone.')) return
    setDeleting(id)
    try {
      await deleteQuiz(id)
      setQuizzes(q => q.filter(x => x.id !== id))
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="app-shell">
      <Sidebar role="cms_admin" />
      <div className="main-content">
        <TopNav title="Quiz Management" />
        <div className="page-wrapper">
          <div className="page-header">
            <div>
              <h2>All Quizzes</h2>
              <p>{quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''} total</p>
            </div>
            <button
              id="create-quiz-btn"
              className="btn btn-primary"
              onClick={() => navigate('/cms/quizzes/create')}
            >
              ＋ Create Quiz
            </button>
          </div>

          <div className="card fade-in" style={{ padding: 0, overflow: 'hidden' }}>
            {loading ? (
              <Loader text="Loading quizzes..." />
            ) : quizzes.length === 0 ? (
              <div style={{ padding: 48, textAlign: 'center', color: 'var(--clr-text-muted)' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
                <p style={{ fontWeight: 600 }}>No quizzes yet</p>
                <p style={{ fontSize: 13, marginTop: 4 }}>Create your first quiz to get started.</p>
              </div>
            ) : (
              <table className="sparkl-table">
                <thead>
                  <tr>
                    <th>#ID</th>
                    <th>Title</th>
                    <th>Questions</th>
                    <th>Total Score</th>
                    <th>Duration</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quizzes.map(q => (
                    <tr key={q.id}>
                      <td style={{ color: 'var(--clr-text-dim)', fontSize: 13 }}>#{q.id}</td>
                      <td style={{ fontWeight: 600 }}>{q.title}</td>
                      <td>{q.no_of_questions}</td>
                      <td>{q.total_score}</td>
                      <td>{q.duration_minutes} min</td>
                      <td>
                        <span className={`badge ${q.is_published ? 'badge-success' : 'badge-warning'}`}>
                          {q.is_published ? '✓ Published' : '○ Draft'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            id={`edit-questions-${q.id}`}
                            className="btn btn-secondary btn-sm"
                            onClick={() => navigate(`/cms/quizzes/${q.id}/questions`)}
                          >
                            ✎ Questions
                          </button>
                          <button
                            id={`view-report-${q.id}`}
                            className="btn btn-secondary btn-sm"
                            onClick={() => navigate(`/cms/quizzes/${q.id}/report`)}
                          >
                            📊 Report
                          </button>
                          <button
                            id={`delete-quiz-${q.id}`}
                            className="btn btn-danger btn-sm"
                            disabled={deleting === q.id}
                            onClick={() => handleDelete(q.id)}
                          >
                            🗑
                          </button>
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
