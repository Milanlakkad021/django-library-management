import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const Logout = () => {

    const { logout } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)

    const handleLogout = async () => {

        setLoading(true)

        try {
            await logout()
            navigate('/login', { replace: true })

        } catch (err) {
            alert(err.message)

        } finally {
            setLoading(false)
        }
    }

    return (
        <button
            onClick={handleLogout}
            disabled={loading}
        >
            {loading ? 'Logging out...' : 'Logout'}
        </button>
    )
}

export default Logout