import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { login, storeToken, isAuthenticated } from '../api/auth'

export default function LoginPage() {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated()) {
      navigate('/dashboard', { replace: true })
    }
  }, [navigate])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const response = await login(username, password)
      if (!response?.token) throw new Error('No token returned from server')
      storeToken(response.token)
      console.log('TOKEN SAVED:', !!localStorage.getItem('token'))
      navigate('/dashboard', { replace: true })
    } catch (err: any) {
      console.error('login error', err)
      const data = err?.response?.data
      const status = err?.response?.status
      let msg: string

      if (err?.code === 'ECONNABORTED') {
        msg = 'Request timed out. Is the backend running at http://localhost:5000?'
      } else if (!err?.response) {
        msg = 'Cannot reach the API server. Make sure the backend is running at http://localhost:5000.'
      } else if (status === 400) {
        msg = (typeof data === 'string' ? data : data?.error || data?.message) || 'Bad request – check username and password.'
      } else if (status === 401) {
        msg = 'Invalid username or password.'
      } else if (status >= 500) {
        msg = (typeof data === 'string' ? data : data?.error || data?.message) || `Server error (${status}).`
      } else {
        msg = (typeof data === 'string' ? data : data?.error || data?.message) || err?.message || 'Login failed'
      }
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md">
        <div className="card p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">SmartAttend</h2>
            <p className="mt-1 text-sm text-gray-500">Sign in to your account</p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label">Username</label>
              <input
                className="input"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Username"
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete="current-password"
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-700">
            <p className="font-medium">Demo credentials</p>
            <p>Username: admin / Password: admin</p>
          </div>
        </div>
      </div>
    </div>
  )
}
