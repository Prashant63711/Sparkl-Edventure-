import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// CMS pages
import CMSLogin from './pages/cms/CMSLogin'
import CMSQuizList from './pages/cms/CMSQuizList'
import CMSCreateQuizStep1 from './pages/cms/CMSCreateQuizStep1'
import CMSCreateQuizStep2 from './pages/cms/CMSCreateQuizStep2'
import CMSQuizReport from './pages/cms/CMSQuizReport'
import CMSQuestions from './pages/cms/CMSQuestions'

// Student pages
import StudentLogin from './pages/student/StudentLogin'
import StudentRegister from './pages/student/StudentRegister'
import StudentDashboard from './pages/student/StudentDashboard'
import TestScreen from './pages/student/TestScreen'
import ResultScreen from './pages/student/ResultScreen'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/cms/login" replace />} />

          {/* CMS Routes */}
          <Route path="/cms/login" element={<CMSLogin />} />
          <Route path="/cms/quizzes" element={
            <ProtectedRoute role="cms_admin"><CMSQuizList /></ProtectedRoute>
          } />
          <Route path="/cms/quizzes/create" element={
            <ProtectedRoute role="cms_admin"><CMSCreateQuizStep1 /></ProtectedRoute>
          } />
          <Route path="/cms/quizzes/:id/questions" element={
            <ProtectedRoute role="cms_admin"><CMSCreateQuizStep2 /></ProtectedRoute>
          } />
          <Route path="/cms/quizzes/:id/report" element={
            <ProtectedRoute role="cms_admin"><CMSQuizReport /></ProtectedRoute>
          } />
          <Route path="/cms/questions" element={
            <ProtectedRoute role="cms_admin"><CMSQuestions /></ProtectedRoute>
          } />

          {/* Student Routes */}
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/student/register" element={<StudentRegister />} />
          <Route path="/student/dashboard" element={
            <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>
          } />
          <Route path="/student/attempt/:attemptId" element={
            <ProtectedRoute role="student"><TestScreen /></ProtectedRoute>
          } />
          <Route path="/student/attempt/:attemptId/result" element={
            <ProtectedRoute role="student"><ResultScreen /></ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
