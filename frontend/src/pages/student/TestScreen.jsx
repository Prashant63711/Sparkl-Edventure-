import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import TopNav from '../../components/TopNav'
import Loader from '../../components/Loader'
import { getQuestion, saveAnswer, submitAttempt } from '../../api'

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function TestScreen() {
  const { attemptId } = useParams()
  const navigate = useNavigate()

  const [questionData, setQuestionData] = useState(null)
  const [currentOrder, setCurrentOrder] = useState(1)
  const [timeLeft, setTimeLeft] = useState(null)
  const [status, setStatus] = useState('in_progress')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [selectedOption, setSelectedOption] = useState(null)
  const [savingAnswer, setSavingAnswer] = useState(false)

  const timeRef = useRef(timeLeft)
  const statusRef = useRef(status)
  timeRef.current = timeLeft
  statusRef.current = status

  // Load question at given order
  const loadQuestion = useCallback(async (order) => {
    setLoading(true)
    try {
      const { data } = await getQuestion(attemptId, order)
      setQuestionData(data)
      setSelectedOption(data.selected_option || null)
      // Only set timeLeft once from server (don't override client countdown)
      if (timeLeft === null) {
        setTimeLeft(data.time_remaining_seconds)
      }
    } catch (err) {
      if (err.response?.status === 400) {
        // Attempt already completed — redirect to results
        navigate(`/student/attempt/${attemptId}/result`)
      }
    } finally {
      setLoading(false)
    }
  }, [attemptId, timeLeft, navigate])

  useEffect(() => {
    loadQuestion(1)
  }, [attemptId]) // Only on mount

  // ── Countdown Timer ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (timeLeft === null || statusRef.current !== 'in_progress') return

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval)
          handleAutoSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [timeLeft !== null]) // Start once timeLeft is initialized

  const handleAutoSubmit = async () => {
    if (statusRef.current === 'completed') return
    setStatus('completed')
    setSubmitting(true)
    try {
      await submitAttempt(attemptId)
      navigate(`/student/attempt/${attemptId}/result`)
    } catch {
      navigate(`/student/attempt/${attemptId}/result`)
    }
  }

  const handleSelectOption = async (opt) => {
    if (savingAnswer || !questionData) return
    setSelectedOption(opt)
    setSavingAnswer(true)
    try {
      await saveAnswer(attemptId, {
        question_id: questionData.question_id,
        selected_option: opt,
        time_remaining_seconds: timeRef.current || 0,
      })
    } finally {
      setSavingAnswer(false)
    }
  }

  const handleNav = async (direction) => {
    const next = currentOrder + direction
    if (next < 1 || (questionData && next > questionData.total_questions)) return
    setCurrentOrder(next)
    await loadQuestion(next)
  }

  const handleManualSubmit = async () => {
    if (!window.confirm('Are you sure you want to submit the test? You cannot change answers after submission.')) return
    setSubmitting(true)
    try {
      await saveAnswer(attemptId, {
        question_id: questionData?.question_id,
        selected_option: selectedOption,
        time_remaining_seconds: timeRef.current || 0,
      })
      await submitAttempt(attemptId)
      navigate(`/student/attempt/${attemptId}/result`)
    } finally {
      setSubmitting(false)
    }
  }

  const timerClass = timeLeft === null ? '' : timeLeft < 60 ? 'danger' : timeLeft < 300 ? 'warning' : ''

  const totalQ = questionData?.total_questions || 1
  const progress = ((currentOrder - 1) / totalQ) * 100

  return (
    <div className="app-shell">
      <Sidebar role="student" />
      <div className="main-content">
        <TopNav title="Quiz" />
        <div className="page-wrapper" style={{ maxWidth: 780 }}>

          {/* Top bar: progress + timer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--clr-text-muted)' }}>
              Question {currentOrder} of {totalQ}
            </div>

            {timeLeft !== null && (
              <div id="quiz-timer" className={`timer-bar ${timerClass}`}>
                ⏱ {formatTime(timeLeft)}
              </div>
            )}
          </div>

          {/* Progress bar */}
          <div className="progress-bar-wrap">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>

          {loading ? (
            <Loader text="Loading question..." />
          ) : questionData ? (
            <div className="question-card fade-in">
              {/* Marks chip */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                <span className="badge badge-info">🏆 {questionData.marks} mark{questionData.marks !== 1 ? 's' : ''}</span>
              </div>

              {/* Question */}
              <div className="question-text">{questionData.question_text}</div>

              {/* Options */}
              <div className="options-grid">
                {Object.entries(questionData.options || {}).map(([key, val]) => (
                  <button
                    key={key}
                    id={`option-${key}`}
                    className={`option-btn ${selectedOption === key ? 'selected' : ''}`}
                    onClick={() => handleSelectOption(key)}
                    disabled={savingAnswer}
                  >
                    <span className="option-label">{key}</span>
                    <span style={{ flex: 1 }}>{val}</span>
                    {savingAnswer && selectedOption === key && (
                      <span style={{ fontSize: 12, color: 'var(--clr-text-dim)' }}>💾</span>
                    )}
                  </button>
                ))}
              </div>

              {/* Navigation */}
              <div style={{ display: 'flex', gap: 12, marginTop: 28, justifyContent: 'space-between', alignItems: 'center' }}>
                <button
                  id="prev-question-btn"
                  className="btn btn-secondary"
                  onClick={() => handleNav(-1)}
                  disabled={currentOrder === 1 || loading}
                >
                  ← Prev
                </button>

                <button
                  id="submit-test-btn"
                  className="btn btn-danger"
                  onClick={handleManualSubmit}
                  disabled={submitting}
                >
                  {submitting ? '⏳ Submitting...' : '🏁 Submit Test'}
                </button>

                <button
                  id="next-question-btn"
                  className="btn btn-secondary"
                  onClick={() => handleNav(1)}
                  disabled={currentOrder === totalQ || loading}
                >
                  Next →
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
