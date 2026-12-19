import { useState } from 'react'
import { useNavigate } from 'react-router'
import { linkHandle, syncHandle, verifyHandle } from '../api/client.js'
import { useLang } from '../context/LanguageContext.jsx'
import Field from '../components/Field.jsx'

function errorKey(err) {
  if (err?.status === 429) return 'link.err.rate'
  if (err instanceof TypeError) return 'link.err.network'
  switch (err?.body?.error) {
    case 'missing_handle':
      return 'link.err.missing'
    case 'handle_not_found':
      return 'link.err.notFound'
    case 'token_not_in_profile':
      return 'link.err.token'
    case 'judge_unavailable':
      return 'link.err.judge'
    default:
      return 'link.err.generic'
  }
}

const secondaryClass =
  'rounded-full border border-bone/25 px-5 py-2.5 text-xs uppercase tracking-[0.15em] text-bone transition-colors duration-300 hover:border-bone/50 hover:bg-steel'

function LinkAccount() {
  const { t } = useLang()
  const navigate = useNavigate()
  const [handle, setHandle] = useState('')
  const [info, setInfo] = useState(null)
  const [verified, setVerified] = useState(false)
  const [busy, setBusy] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function run(action) {
    setError('')
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setError(errorKey(err))
    } finally {
      setBusy(false)
      setSyncing(false)
    }
  }

  function handleFind(e) {
    e.preventDefault()
    if (!handle.trim()) {
      setError('link.err.missing')
      return
    }
    run(async () => {
      setInfo(await linkHandle(handle.trim()))
      setVerified(false)
      setCopied(false)
    })
  }

  function handleVerify() {
    run(async () => {
      await verifyHandle()
      setVerified(true)
    })
  }

  function handleSync() {
    setSyncing(true)
    run(async () => {
      await syncHandle()
      navigate('/trainee')
    })
  }

  async function copyToken() {
    try {
      await navigator.clipboard.writeText(info.token)
      setCopied(true)
    } catch {
      // clipboard not available: the code is still on screen to copy by hand
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">
        {t('link.title')}
      </h1>
      <p className="mt-2 max-w-xl text-ash">{t('link.subtitle')}</p>

      <section className="mt-8 flex flex-col gap-5 rounded-crow border border-line bg-surface p-6">
        {!info && (
          <form onSubmit={handleFind} noValidate className="flex flex-col gap-5">
            <Field
              label={t('link.handleLabel')}
              id="handle"
              autoComplete="off"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
            />
            <button type="submit" disabled={busy} className="btn-crow disabled:opacity-60">
              {t('link.find')}
            </button>
          </form>
        )}

        {info && !verified && (
          <>
            <p className="font-display text-2xl">
              {t('link.found', { handle: info.handle })}
            </p>
            <p className="text-sm text-ash">{t('link.instr')}</p>
            <code
              dir="ltr"
              className="select-all break-all rounded-crow border border-line bg-night px-4 py-3 text-start text-sm text-bone"
            >
              {info.token}
            </code>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={copyToken} className={secondaryClass}>
                {copied ? t('link.copied') : t('link.copy')}
              </button>
              <a
                href="https://codeforces.com/settings/social"
                target="_blank"
                rel="noopener noreferrer"
                className={secondaryClass}
              >
                {t('link.openSettings')}
              </a>
            </div>
            <button
              type="button"
              onClick={handleVerify}
              disabled={busy}
              className="btn-crow disabled:opacity-60"
            >
              {t('link.verify')}
            </button>
          </>
        )}

        {info && verified && (
          <>
            <p className="font-display text-2xl">{t('link.verified')}</p>
            <button
              type="button"
              onClick={handleSync}
              disabled={busy}
              className="btn-crow disabled:opacity-60"
            >
              {t('link.sync')}
            </button>
            {syncing && (
              <p role="status" className="text-sm text-ash">
                {t('link.syncing')}
              </p>
            )}
          </>
        )}

        {error && (
          <p role="alert" className="border-s-2 border-ash ps-3 text-sm text-bone">
            {t(error)}
          </p>
        )}
      </section>
    </main>
  )
}

export default LinkAccount
