import { createContext, useContext, useEffect, useState } from 'react'
import {
  login as apiLogin,
  logout as apiLogout,
  me as apiMe,
  signup as apiSignup,
} from '../api/client.js'

const AuthContext = createContext(null)

// Backend roles -> the UI roles the routes use (App.jsx)
const ROLE_TO_UI = {
  super_admin: 'admin',
  trainer: 'coach',
  trainee: 'trainee',
  admin: 'admin',
  coach: 'coach',
}

// Backend error codes -> something a person can read
const ERROR_TEXT = {
  bad_credentials: 'Wrong email or password.',
  missing_fields: 'Enter your email and password.',
  weak_password: 'Password must be at least 8 characters.',
  email_taken: 'That email already has an account.',
  not_authenticated: 'Sign in to continue.',
  invalid_token: 'Your session expired. Sign in again.',
  user_gone: 'That account no longer exists.',
  forbidden: 'You do not have access to this page.',
  fields_missing: 'Fill in all the fields.',
  bad_email: 'Enter a valid email address.',
  bad_name: 'Enter your name.',
}

function toUser(apiUser) {
  if (!apiUser) return null
  return {
    id: apiUser.id,
    email: apiUser.email,
    name: apiUser.name ?? '',
    role: ROLE_TO_UI[apiUser.role] ?? 'trainee',
    backendRole: apiUser.role,
    trainerId: apiUser.trainer_id ?? null,
  }
}

function messageOf(error) {
  const code = error?.body?.error ?? error?.message
  return ERROR_TEXT[code] ?? 'Something went wrong. Try again.'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [restoring, setRestoring] = useState(true)

  // The session cookie is httpOnly, so the only way to know whether someone is
  // signed in is to ask the backend once, on mount.
  useEffect(() => {
    let alive = true
    apiMe()
      .then((apiUser) => {
        if (alive) setUser(toUser(apiUser))
      })
      .catch(() => {
        if (alive) setUser(null)
      })
      .finally(() => {
        if (alive) setRestoring(false)
      })
    return () => {
      alive = false
    }
  }, [])

  // Resolves with the signed-in user, throws with a readable message on failure.
  async function login(email, password) {
    try {
      const apiUser = await apiLogin(email, password)
      const next = toUser(apiUser)
      setUser(next)
      return next
    } catch (error) {
      throw new Error(messageOf(error))
    }
  }

  // Sign-up always creates a trainee; the backend decides that, not the form.
  async function register(name, email, password) {
    try {
      const apiUser = await apiSignup(email, password, name)
      const next = toUser(apiUser)
      setUser(next)
      return next
    } catch (error) {
      throw new Error(messageOf(error))
    }
  }

  async function logout() {
    // Clear locally first so the UI reacts immediately, then drop the cookie.
    setUser(null)
    try {
      await apiLogout()
    } catch {
      // the cookie is httpOnly: if this call fails the session ends when it expires
    }
  }

  // Hold the first render until we know whether a session exists, so a guarded
  // route does not bounce a signed-in user to /login for a moment.
  if (restoring) return null

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
