import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const Login = () => {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const handleLogin = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            await login(username, password)
            navigate('/', { replace: true })

        } catch (err) {
            setError(
                err.response?.data?.non_field_errors?.[0]
                || 'Login failed'
            )
        } finally {
            setLoading(false)
        }
    }


    return (
        <div className="flex pt-10 justify-center h-screen bg-gray-100">
            <form onSubmit={handleLogin} className="pt-5 flex flex-col items-center bg-white rounded-lg shadow-xl h-110 w-100">
                <h2 className="text-4xl mb-4 font-bold flex justify-center ">Welcome to the <br /> Library</h2>
                <input className='px-5 w-80 font-medium py-2 border-2 outline-none rounded mb-2' type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
                <input className='px-5 w-80 font-medium py-2 border-2 outline-none rounded mb-2' type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                {error && (
                    <div className="bg-red-50 border border-red-200
                    text-red-600 rounded-lg p-3 mb-2 text-sm">
                        {error}
                    </div>
                )}
                <button className='border-2 rounded px-4 py-2' type="submit" disabled={loading}>
                    {loading ? 'Signing in...' : 'Sign in'}
                </button>
            </form >
        </div >
    )
}

export default Login
