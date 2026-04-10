import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import TopNav from '../../components/TopNav'
import Loader from '../../components/Loader'
import { getResult } from '../../api'

function OptionRow({ optKey, optVal, isSelected, isCorrect }) {
  let cls = ''
  if (isSelected && isCorrect) cls = 'correct'
  else if (isSelected && !isCorrect) cls = 'wrong'
  else if (isCorrect) cls = 'correct'

  return (
    <div
      className={`option-btn ${cls}`}
      style={{ cursor: 'default', marginBottom: 8 }}
    >
      <span className="option-label">{optKey}</span>
      <span style={{ flex: 1 }}>{optVal}</span>
      {isSelected && <span style={{ fontWeight: 700 }}>{isCorrect ? '✓ Your Answer' : '✗ Your Answer'}</span>}
      {!isSelected && isCorrect && <span style={{ fontWeight: 700, color: '#10b981' }}>✓ Correct</span>}
    </div>
  )
}

export default function ResultScreen() {
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getResult(attemptId)
      .then(({ data }) => setResult(data))
      .catch(() => navigate('/student/dashboard'))
      .finally(() => setLoading(false))
  }, [attemptId])

  if (loading) return (
    <div className="app-shell">
      <Sidebar role="student" />
      <div className="main-content"><TopNav title="Results" /><Loader /></div>
    </div>
  )

  const percentage = result
    ? ((parseFloat(result.score) / parseFloat(result.total_score)) * 100).toFixed(1)
    : 0

  const correct = result?.answers?.filter(a => a.is_correct).length ?? 0
  const total = result?.answers?.length ?? 0

  return (
    <div className="app-shell">
      <Sidebar role="student" />
      <div className="main-content">
        <TopNav title="Quiz Results" />
        <div className="page-wrapper" style={{ maxWidth: 780 }}>

          {/* Score banner */}
          <div className="score-banner fade-in">
            <div className="score-num">{result?.score}</div>
            <div className="score-label">
              out of {result?.total_score} · {percentage}%
            </div>
            <div style={{ marginTop: 16, display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
              <span className="badge badge-success">✓ {correct} correct</span>
              <span className="badge badge-danger">✗ {total - correct} incorrect</span>
              <span className="badge badge-info">{total} questions</span>
            </div>
          </div>

          {/* Answer breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {result?.answers?.map((ans, idx) => (
              <div key={ans.question_id} className="card fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                  <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--clr-text-muted)' }}>
                    Q{idx + 1}
                  </span>
                  <span className={`badge ${ans.is_correct ? 'badge-success' : 'badge-danger'}`}>
                    {ans.is_correct ? `✓ +${ans.marks_awarded}` : '✗ 0'}
                  </span>
                </div>

                <div className="question-text" style={{ fontSize: 15, marginBottom: 16 }}>
                  {ans.question_text}
                </div>

                {Object.entries(ans.options || {}).map(([key, val]) => (
                  <OptionRow
                    key={key}
                    optKey={key}
                    optVal={val}
                    isSelected={ans.selected_option === key}
                    isCorrect={ans.correct_option === key}
                  />
                ))}

                {!ans.selected_option && (
                  <div style={{ fontSize: 13, color: 'var(--clr-text-dim)', marginTop: 8, fontStyle: 'italic' }}>
                    ⚠ Not answered
                  </div>
                )}

                {ans.solution_text && (
                  <div style={{
                    marginTop: 14, padding: '10px 14px',
                    background: 'rgba(16,185,129,0.07)',
                    border: '1px solid rgba(16,185,129,0.2)',
                    borderRadius: 8, fontSize: 13,
                    color: 'var(--clr-text-muted)',
                  }}>
                    💡 <strong>Explanation:</strong> {ans.solution_text}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 32 }}>
            <button
              id="back-to-dashboard-btn"
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/student/dashboard')}
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
