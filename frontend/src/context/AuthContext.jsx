import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  function login(email) {
    // TEMPORARY: fake role detection until the real backend login exists
    const role = email.includes('admin')
      ? 'admin'
      : email.includes('coach')
        ? 'coach'
        : 'trainee'
    setUser({ email, role })
    return role
  }

  function register(name, email) {
    // Sign-up ALWAYS creates a trainee. The user never chooses the role.
    setUser({ name, email, role: 'trainee' })
  }

  function logout() {
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
