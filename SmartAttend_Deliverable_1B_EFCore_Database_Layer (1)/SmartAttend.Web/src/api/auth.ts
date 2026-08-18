import api from './client'

export interface LoginResponse {
  token: string
  user?: {
    id?: string
    username?: string
    role?: string
    tenantId?: string
  }
}

export interface DecodedToken {
  sub?: string
  username?: string
  role?: string
  tenant_id?: string
  exp?: number
  iat?: number
}

function decodeJwt<T = any>(token: string): T | null {
  try {
    const parts = token.split('.')
    if (parts.length < 2) return null
    const base64Url = parts[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload) as T
  } catch {
    return null
  }
}

/**
 * Authenticate against the backend.
 * POST {API_BASE_URL}/api/auth/login  with { username, password }
 */
export async function login(username: string, password: string): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>('/api/auth/login', { username, password })
  return res.data
}

/**
 * Persist the JWT and decoded user info.
 */
export function storeToken(token: string): void {
  localStorage.setItem('token', token)
  try {
    const decoded = decodeJwt<DecodedToken>(token)
    if (decoded) {
      localStorage.setItem(
        'user',
        JSON.stringify({
          id: decoded.sub,
          username: decoded.username,
          role: decoded.role,
          tenant_id: decoded.tenant_id
        })
      )
    }
  } catch {
    // If the token can't be decoded, still keep the raw token.
  }
}

/**
 * Clear the JWT and user info.
 */
export function logout(): void {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

/**
 * Return the currently stored token (or null).
 */
export function getToken(): string | null {
  return localStorage.getItem('token')
}

/**
 * Return the decoded user object (or null).
 */
export function getUser(): DecodedToken | null {
  const raw = localStorage.getItem('user')
  if (!raw) return null
  try {
    return JSON.parse(raw) as DecodedToken
  } catch {
    return null
  }
}

/**
 * True if a token exists and (if it has an exp claim) is not expired.
 */
export function isAuthenticated(): boolean {
  const token = getToken()
  if (!token) return false
  try {
    const decoded = decodeJwt<DecodedToken>(token)
    if (decoded && decoded.exp && decoded.exp * 1000 < Date.now()) {
      logout()
      return false
    }
    return true
  } catch {
    return true
  }
}