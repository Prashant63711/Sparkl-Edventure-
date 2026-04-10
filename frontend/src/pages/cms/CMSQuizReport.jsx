import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import TopNav from '../../components/TopNav'
import Loader from '../../components/Loader'
import { getQuizReport } from '../../api'

function OptionPill({ label, isSelected, isCorrect }) {
  let cls = ''
  if (isSelected && isCorrect) cls = 'correct'
  else if (isSelected && !isCorrect) cls = 'wrong'
  else if (isCorrect) cls = 'correct'

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '3px 10px',
      borderRadius: 6,
      fontSize: 13,
      fontWeight: 600,
      marginRight: 6,
      border: '1px solid',
      borderColor: cls === 'correct' ? 'var(--clr-accent-green)' : cls === 'wrong' ? 'var(--clr-accent-red)' : 'var(--glass-border)',
      background: cls === 'correct' ? 'rgba(16,185,129,0.12)' : cls === 'wrong' ? 'rgba(239,68,68,0.12)' : 'var(--glass-bg)',
      color: cls === 'correct' ? '#10b981' : cls === 'wrong' ? '#ef4444' : 'var(--clr-text-muted)',
    }}>
      {label}
      {isSelected && <span>{isCorrect ? ' ✓' : ' ✗'}</span>}
    </span>
  )
}

export default function CMSQuizReport() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState({})

  useEffect(() => {
    getQuizReport(id)
      .then(({ data }) => setReport(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  const toggleExpand = (attemptId) => {
    setExpanded(e => ({ ...e, [attemptId]: !e[attemptId] }))
  }

  if (loading) return (
    <div className="app-shell">
      <Sidebar role="cms_admin" />
      <div className="main-content"><TopNav title="Quiz Report" /><Loader /></div>
    </div>
  )

  return (
    <div className="app-shell">
      <Sidebar role="cms_admin" />
      <div className="main-content">
        <TopNav title="Quiz Report" />
        <div className="page-wrapper">
          <div className="page-header">
            <div>
              <h2>{report?.quiz_title}</h2>
              <p>
                {report?.participant_count} participant{report?.participant_count !== 1 ? 's' : ''}
                &nbsp;· Total score: {report?.total_score}
              </p>
            </div>
            <button className="btn btn-secondary" onClick={() => navigate('/cms/quizzes')}>
              ← Back
            </button>
          </div>

          {report?.results.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48, color: 'var(--clr-text-muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
              <p style={{ fontWeight: 600 }}>No attempts yet</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Students haven't started this quiz.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {report?.results.map(attempt => (
                <div key={attempt.id} className="card fade-in" style={{ padding: 0, overflow: 'hidden' }}>
                  {/* Attempt header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px 20px',
                      cursor: 'pointer',
                      borderBottom: expanded[attempt.id] ? '1px solid var(--glass-border)' : 'none',
                    }}
                    onClick={() => toggleExpand(attempt.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--clr-primary), var(--clr-primary-dark))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: 15, color: '#fff',
                      }}>
                        {attempt.student_name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700 }}>{attempt.student_name}</div>
                        <div style={{ fontSize: 12, color: 'var(--clr-text-muted)' }}>@{attempt.student_username}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', align: 'center', gap: 16 }}>
                      <span className={`badge ${attempt.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                        {attempt.status === 'completed' ? '✓ Completed' : '⏳ In Progress'}
                      </span>
                      {attempt.status === 'completed' && (
                        <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--clr-primary-light)' }}>
                          {attempt.score} / {report?.total_score}
                        </span>
                      )}
                      <span style={{ color: 'var(--clr-text-dim)', fontSize: 18 }}>
                        {expanded[attempt.id] ? '▲' : '▼'}
                      </span>
                    </div>
                  </div>

                  {/* Expanded answer breakdown */}
                  {expanded[attempt.id] && attempt.answers.length > 0 && (
                    <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {attempt.answers.map((ans, idx) => (
                        <div key={ans.question_id} style={{
                          padding: '14px 16px',
                          background: 'var(--glass-bg)',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--glass-border)',
                        }}>
                          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 10 }}>
                            <span style={{ color: 'var(--clr-text-dim)', marginRight: 8 }}>Q{idx + 1}.</span>
                            {ans.question_text}
                          </div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {Object.entries(ans.options || {}).map(([key, val]) => (
                              <OptionPill
                                key={key}
                                label={`${key}: ${val}`}
                                isSelected={ans.selected_option === key}
                                isCorrect={ans.correct_option === key}
                              />
                            ))}
                          </div>
                          {!ans.selected_option && (
                            <div style={{ fontSize: 12, color: 'var(--clr-text-dim)', marginTop: 6 }}>
                              Not answered
                            </div>
                          )}
                          {ans.solution_text && (
                            <div style={{ fontSize: 13, color: 'var(--clr-text-muted)', marginTop: 8, fontStyle: 'italic' }}>
                              💡 {ans.solution_text}
                            </div>
                          )}
                          <div style={{ fontSize: 12, color: 'var(--clr-text-dim)', marginTop: 6 }}>
                            Marks: {ans.marks_awarded}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
