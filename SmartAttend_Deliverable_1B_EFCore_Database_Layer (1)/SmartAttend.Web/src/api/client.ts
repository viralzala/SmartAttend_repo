import axios, { AxiosError } from 'axios'

/**
 * Central API client for SmartAttend.
 *
 * In development the Vite dev server proxies /api/* -> backend (see vite.config.ts),
 * so the browser can use same-origin relative paths without CORS.
 * In production set VITE_API_URL to the backend origin, e.g. https://api.example.com
 */
const isDev = typeof window !== 'undefined' && window.location.hostname === 'localhost'
export const API_BASE_URL: string =
  (import.meta as any).env?.VITE_API_URL || (isDev ? '' : 'http://localhost:5000')

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Attach the JWT to every protected request automatically:
//   Authorization: Bearer <token>
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')

  if (token) {
    if (config.headers && typeof (config.headers as any).set === 'function') {
      (config.headers as any).set('Authorization', `Bearer ${token}`)
    } else {
      if (!config.headers) config.headers = {} as any
      ;(config.headers as any)['Authorization'] = `Bearer ${token}`
    }
  }

  return config
})

// Centralized response error handling.
api.interceptors.response.use(
  r => r,
  (error: AxiosError) => {
    // Never redirect on the login endpoint itself (would create a loop).
    const isLoginRequest = error.config?.url?.toLowerCase().includes('/auth/login')

    // On 401 (invalid/expired token) for protected requests -> clear + redirect.
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

export default api
