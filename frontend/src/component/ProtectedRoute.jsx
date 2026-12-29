import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import Loader from './Loader'

const ProtectedRoute = ({ children }) => {

    const { token, user, loading } = useAuth()

    if (loading) {
        return <Loader message="Verifying authentication..." />
    }

    if (!token || !user) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default ProtectedRoute