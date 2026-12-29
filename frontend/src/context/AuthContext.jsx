import {
    useState,
    useEffect,
    useCallback
} from 'react'
import api from '../api/axios'
import { AuthContext } from './authStore'

export const AuthProvider = ({ children }) => {

    const [token, setToken] = useState(
        () => localStorage.getItem('token')
    )

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(
        () => Boolean(localStorage.getItem('token'))
    )

    const clearAuth = useCallback(() => {

        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
        setLoading(false)

    }, [])

    // Handle invalid tokens
    useEffect(() => {

        window.addEventListener(
            'auth:unauthorized',
            clearAuth
        )

        return () => {
            window.removeEventListener(
                'auth:unauthorized',
                clearAuth
            )
        }

    }, [clearAuth])

    // Fetch user profile
    useEffect(() => {

        if (!token) return

        const controller = new AbortController()

        api.get('profile/', {
            signal: controller.signal
        })
            .then(response => {

                if (controller.signal.aborted) return

                setUser(response.data)

            })
            .catch(err => {

                if (controller.signal.aborted) return

                if (err.response?.status === 401) {
                    clearAuth()
                } else {
                    console.error(err.message)
                }

            })
            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false)
                }

            })

        return () => controller.abort()

    }, [token, clearAuth])

    // Login
    const login = async (username, password) => {

        const response = await api.post('token/', {
            username,
            password
        })

        const newToken = response.data.token

        localStorage.setItem('token', newToken)

        if (newToken !== token) {
            setUser(null)
            setLoading(true)
            setToken(newToken)
        } else {
            const profile = await api.get('profile/')
            setUser(profile.data)
            setLoading(false)
        }
    }

    // Logout
    const logout = async () => {

        try {
            await api.post('logout/')

        } catch (err) {

            if (err.response?.status !== 401) {
                throw err
            }
        }

        clearAuth()
    }

    return (
        <AuthContext.Provider value={{
            token,
            user,
            loading,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    )
}
