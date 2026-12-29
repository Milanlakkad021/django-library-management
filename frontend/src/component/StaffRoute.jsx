import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import Loader from './Loader'

const StaffRoute = ({ children }) => {

    const { token, user, loading } = useAuth()

    if (loading) {
        return <Loader message="Verifying authentication..." />
    }

    if (!token || !user) {
        return <Navigate to="/login" replace />
    }

    if (!user.is_staff) {
        return <Navigate to="/" replace />
    }

    return children
}

export default StaffRoute