import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useLang } from '../context/LanguageContext.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'

// Same limits the backend enforces (password max is bcrypt's 72 byte limit)
const MAX_NAME = 100
const MAX_EMAIL = 254
const MAX_PASSWORD = 72

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { register } = useAuth()
  const { t } = useLang()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !password || !confirm) {
      setError('register.errorEmpty')
      return
    }
    if (name.length > MAX_NAME || email.length > MAX_EMAIL) {
      setError('register.errorTooLong')
      return
    }
    if (password.length < 8) {
      setError('register.errorShort')
      return
    }
    if (password.length > MAX_PASSWORD) {
      setError('register.errorLong')
      return
    }
    if (password !== confirm) {
      setError('register.errorMatch')
      return
    }
    setError('')
    setBusy(true)
    try {
      const user = await register(name, email, password)
      navigate(`/${user.role}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title={t('register.title')} subtitle={t('register.subtitle')}>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5 rounded-crow border border-line bg-surface/90 p-8"
      >
        <Field
          label={t('auth.name')}
          id="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Field
          label={t('auth.email')}
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label={t('auth.password')}
          id="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Field
          label={t('auth.confirm')}
          id="confirm"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />

        {error && (
          <p role="alert" className="border-s-2 border-ash ps-3 text-sm text-bone">
            {error.includes('.') && !error.includes(' ') ? t(error) : error}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn-crow mt-2 disabled:opacity-60">
          {t('register.submit')}
        </button>

        <Link
          to="/login"
          className="text-center text-sm text-ash transition-colors duration-300 hover:text-bone"
        >
          {t('register.hasAccount')}
        </Link>
      </form>
    </AuthLayout>
  )
}

export default Register
