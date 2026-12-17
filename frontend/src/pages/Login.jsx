 import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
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
    <main className="relative min-h-screen overflow-hidden">
      <img
        src="/images/ravens-tower.webp"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-40"
      />
      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-12 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Link
            to="/"
            className="font-display text-xl tracking-wide text-ash transition-colors duration-300 hover:text-bone"
          >
            The Crows
          </Link>
          <h1 className="font-display text-5xl font-semibold md:text-6xl">
            Welcome back
          </h1>
          <p className="max-w-md text-ash">
            Your Codeforces history, turned into a training plan.
          </p>
        </div>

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
            <p role="alert" className="text-sm text-bone border-s-2 border-ash ps-3">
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
      </div>
    </main>
  )
}

export default Login