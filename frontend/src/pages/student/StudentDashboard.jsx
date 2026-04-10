import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import TopNav from '../../components/TopNav'
import Loader from '../../components/Loader'
import { getDashboard, startAttempt } from '../../api'

function QuizCard({ quiz, onAction }) {
  const { attempt_status, attempt_id, score, total_score } = quiz
  const isNotStarted = attempt_status === 'not_started'
  const isInProgress = attempt_status === 'in_progress'
  const isCompleted = attempt_status === 'completed'

  return (
    <div className="quiz-card">
      <h3>{quiz.title}</h3>
      {quiz.description && (
        <p style={{ fontSize: 13, color: 'var(--clr-text-muted)', marginBottom: 10 }}>
          {quiz.description}
        </p>
      )}
      <div className="quiz-meta">
        <span>📋 {quiz.no_of_questions} questions</span>
        <span>🏆 {quiz.total_score} pts</span>
        <span>⏱ {quiz.duration_minutes} min</span>
      </div>

      {isCompleted && score !== null && (
        <div style={{
          textAlign: 'center',
          padding: '10px',
          background: 'rgba(108,99,255,0.08)',
          borderRadius: 8,
          marginBottom: 12,
          fontSize: 22,
          fontWeight: 800,
          color: 'var(--clr-primary-light)',
        }}>
          {score} <span style={{ fontSize: 14, color: 'var(--clr-text-muted)', fontWeight: 400 }}>/ {quiz.total_score}</span>
        </div>
      )}

      {isNotStarted && (
        <button
          id={`start-quiz-${quiz.id}`}
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => onAction(quiz.id, 'start')}
        >
          🚀 Start Quiz
        </button>
      )}

      {isInProgress && (
        <button
          id={`resume-quiz-${quiz.id}`}
          className="btn btn-success"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => onAction(quiz.id, 'resume', attempt_id)}
        >
          ▶ Resume
        </button>
      )}

      {isCompleted && (
        <button
          id={`viewscore-quiz-${quiz.id}`}
          className="btn btn-secondary"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => onAction(quiz.id, 'view', attempt_id)}
        >
          📊 View Score
        </button>
      )}
    </div>
  )
}

export default function StudentDashboard() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getDashboard()
      .then(({ data }) => setQuizzes(data.results))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleAction = async (quizId, action, attemptId) => {
    if (action === 'start' || action === 'resume') {
      setStarting(quizId)
      try {
        const { data } = await startAttempt(quizId)
        navigate(`/student/attempt/${data.attempt_id}`)
      } catch (err) {
        // Already completed — try going to result
        if (err.response?.status === 409) {
          navigate(`/student/attempt/${err.response.data.attempt_id}/result`)
        }
      } finally {
        setStarting(null)
      }
    } else if (action === 'view') {
      navigate(`/student/attempt/${attemptId}/result`)
    }
  }

  return (
    <div className="app-shell">
      <Sidebar role="student" />
      <div className="main-content">
        <TopNav title="My Dashboard" />
        <div className="page-wrapper">
          <div className="page-header">
            <div>
              <h2>Available Quizzes</h2>
              <p>{quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''} available</p>
            </div>
          </div>

          {loading ? (
            <Loader text="Loading quizzes..." />
          ) : quizzes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 64, color: 'var(--clr-text-muted)' }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>🎓</div>
              <p style={{ fontWeight: 600, fontSize: 16 }}>No quizzes available yet</p>
              <p style={{ fontSize: 14, marginTop: 4 }}>Check back soon!</p>
            </div>
          ) : (
            <div className="quiz-grid">
              {quizzes.map(quiz => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  onAction={handleAction}
                  loading={starting === quiz.id}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
