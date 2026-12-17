import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const { register } = useAuth()
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    if (!name || !email || !password || !confirm) {
      setError('Fill in all the fields.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setError('')
    register(name, email)
    navigate('/trainee')
  }

  return (
    <AuthLayout
      title="Join the ravens"
      subtitle="Create a trainee account. Coach accounts are created by an admin."
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5 rounded-crow border border-line bg-surface/90 p-8"
      >
        <Field
          label="Full name"
          id="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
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
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Field
          label="Confirm password"
          id="confirm"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />

        {error && (
          <p role="alert" className="border-s-2 border-ash ps-3 text-sm text-bone">
            {error}
          </p>
        )}

        <button type="submit" className="btn-crow mt-2">
          Create account
        </button>

        <Link
          to="/login"
          className="text-center text-sm text-ash transition-colors duration-300 hover:text-bone"
        >
          Already have an account? Sign in
        </Link>
      </form>
    </AuthLayout>
  )
}

export default Register
