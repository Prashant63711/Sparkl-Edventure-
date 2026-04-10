import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { auth } = useAuth()

  if (!auth || !auth.access) {
    return <Navigate to={role === 'student' ? '/student/login' : '/cms/login'} replace />
  }

  if (auth.role !== role) {
    return <Navigate to={auth.role === 'student' ? '/student/dashboard' : '/cms/quizzes'} replace />
  }

  return children
}
