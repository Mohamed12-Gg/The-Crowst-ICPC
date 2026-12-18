import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useLang } from '../context/LanguageContext.jsx'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()
  const { t } = useLang()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email || !password) {
      setError('login.errorEmpty')
      return
    }
    setError('')
    setBusy(true)
    try {
      const user = await login(email, password)
      navigate(`/${user.role}`)
    } catch (err) {
      // a translation key or a plain message; t() passes unknown keys through
      setError(err.message || 'login.errorEmpty')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout title={t('login.title')} subtitle={t('login.subtitle')}>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-5 rounded-crow border border-line bg-surface/90 p-8"
      >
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
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p role="alert" className="border-s-2 border-ash ps-3 text-sm text-bone">
            {t(error)}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="btn-crow mt-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {t('login.submit')}
        </button>

        <Link
          to="/register"
          className="text-center text-sm text-ash transition-colors duration-300 hover:text-bone"
        >
          {t('login.noAccount')}
        </Link>
      </form>
    </AuthLayout>
  )
}

export default Login
