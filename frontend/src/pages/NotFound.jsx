import { Link } from 'react-router'
import { useLang } from '../context/LanguageContext.jsx'

function NotFound() {
  const { t } = useLang()

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-ash">404</p>
      <h1 className="font-display text-5xl font-semibold">{t('notfound.title')}</h1>
      <p className="text-ash">{t('notfound.body')}</p>
      <Link to="/" className="btn-crow mt-2">
        {t('notfound.back')}
      </Link>
    </main>
  )
}

export default NotFound
