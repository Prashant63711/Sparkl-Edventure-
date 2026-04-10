import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach Bearer token from localStorage on each request
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('sparkl_auth')
  if (stored) {
    const { access } = JSON.parse(stored)
    if (access) config.headers.Authorization = `Bearer ${access}`
  }
  return config
})

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true
      const stored = localStorage.getItem('sparkl_auth')
      if (stored) {
        const auth = JSON.parse(stored)
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, {
            refresh: auth.refresh,
          })
          auth.access = data.access
          localStorage.setItem('sparkl_auth', JSON.stringify(auth))
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch {
          localStorage.removeItem('sparkl_auth')
          window.location.href = '/'
        }
      }
    }
    return Promise.reject(err)
  }
)

// ── Auth ────────────────────────────────────────────────────────────────
export const cmsLogin = (data) => api.post('/auth/cms/login/', data)
export const studentLogin = (data) => api.post('/auth/student/login/', data)
export const studentRegister = (data) => api.post('/auth/student/register/', data)

// ── CMS: Questions ──────────────────────────────────────────────────────
export const getQuestions = (params) => api.get('/cms/questions/', { params })
export const createQuestion = (data) => api.post('/cms/questions/', data)
export const updateQuestion = (id, data) => api.patch(`/cms/questions/${id}/`, data)
export const deleteQuestion = (id) => api.delete(`/cms/questions/${id}/`)

// ── CMS: Quizzes ────────────────────────────────────────────────────────
export const getQuizzes = () => api.get('/cms/quizzes/')
export const createQuiz = (data) => api.post('/cms/quizzes/', data)
export const getQuiz = (id) => api.get(`/cms/quizzes/${id}/`)
export const updateQuiz = (id, data) => api.patch(`/cms/quizzes/${id}/`, data)
export const deleteQuiz = (id) => api.delete(`/cms/quizzes/${id}/`)
export const getQuizMappings = (id) => api.get(`/cms/quizzes/${id}/questions/`)
export const bulkSaveMappings = (id, data) => api.post(`/cms/quizzes/${id}/questions/`, data)
export const getQuizReport = (id) => api.get(`/cms/quizzes/${id}/report/`)

// ── Student ─────────────────────────────────────────────────────────────
export const getDashboard = () => api.get('/student/dashboard/')
export const startAttempt = (quizId) => api.post(`/student/quizzes/${quizId}/start/`)
export const getQuestion = (attemptId, order) => api.get(`/student/attempts/${attemptId}/question/${order}/`)
export const saveAnswer = (attemptId, data) => api.post(`/student/attempts/${attemptId}/answer/`, data)
export const submitAttempt = (attemptId) => api.post(`/student/attempts/${attemptId}/submit/`)
export const getResult = (attemptId) => api.get(`/student/attempts/${attemptId}/result/`)

export default api
