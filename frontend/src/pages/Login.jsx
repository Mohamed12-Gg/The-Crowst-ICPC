import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    if (!email || !password) {
      setError('Enter your email and password.')
      return
    }
    setError('')
    const role = login(email)
    navigate(`/${role}`)
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Your Codeforces history, turned into a training plan."
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5 rounded-crow border border-line bg-surface/90 p-8"
      >
        <Field
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Password"
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p role="alert" className="border-s-2 border-ash ps-3 text-sm text-bone">
            {error}
          </p>
        )}

        <button type="submit" className="btn-crow mt-2">
          Sign in
        </button>

        <Link
          to="/register"
          className="text-center text-sm text-ash transition-colors duration-300 hover:text-bone"
        >
          New here? Create an account
        </Link>
      </form>
    </AuthLayout>
  )
}

export default Login
