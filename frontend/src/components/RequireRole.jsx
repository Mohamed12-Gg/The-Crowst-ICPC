import { Navigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

function RequireRole({ role, children }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />

  return children
}

export default RequireRole