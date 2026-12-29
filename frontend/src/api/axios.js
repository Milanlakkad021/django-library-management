import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
})

// Request Interceptor
api.interceptors.request.use((config) => {

    const token = localStorage.getItem('token')

    const isPublic = ['token/', 'register/'].includes(config.url)

    if (token && !isPublic) {
        config.headers.Authorization = `Token ${token}`
    }

    return config
})

// Response Interceptor
api.interceptors.response.use(

    (response) => response,

    (error) => {

        if (
            error.response?.status === 401 &&
            error.config?.headers?.Authorization
        ) {
            localStorage.removeItem('token')

            window.dispatchEvent(
                new Event('auth:unauthorized')
            )
        }

        return Promise.reject(error)
    }
)

export default api