import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'

const Register = () => {

    const navigate = useNavigate()

    const [form, setForm] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    })

    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }))
    }

    const handleRegister = async (e) => {

        e.preventDefault()
        setError(null)

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match')
            return
        }

        setLoading(true)

        try {

            await api.post('register/', {
                username: form.username,
                email: form.email,
                password: form.password
            })

            navigate('/login', { replace: true })

        } catch (err) {

            const data = err.response?.data

            setError(
                data
                    ? Object.values(data).flat().join(' ')
                    : err.message
            )

        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex justify-center p-10">

            <form
                onSubmit={handleRegister}
                className="w-full max-w-md border rounded-lg p-6 space-y-4"
            >

                <h1 className="text-3xl font-bold">
                    Register
                </h1>

                {error && (
                    <p className="text-red-600">{error}</p>
                )}

                <input
                    name="username"
                    placeholder="Username"
                    value={form.username}
                    onChange={handleChange}
                    className="border rounded p-2 w-full"
                    required
                />

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    className="border rounded p-2 w-full"
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    className="border rounded p-2 w-full"
                    required
                />

                <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm Password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className="border rounded p-2 w-full"
                    required
                />

                <button
                    disabled={loading}
                    className="bg-blue-950 text-white p-2 rounded w-full"
                >
                    {loading ? 'Registering...' : 'Register'}
                </button>

                <p>
                    Already have an account?{' '}
                    <Link to="/login" className="text-blue-600">
                        Login
                    </Link>
                </p>

            </form>
        </div>
    )
}

export default Register