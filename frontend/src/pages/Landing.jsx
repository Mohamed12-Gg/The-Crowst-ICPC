import { Link } from 'react-router'
import { useLang } from '../context/LanguageContext.jsx'
import LanguageToggle from '../components/LanguageToggle.jsx'

function Landing() {
  const { t } = useLang()

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden">
      <img
        src="/images/raven-lone.webp"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-60"
      />
      <div className="absolute end-6 top-6 z-20">
        <LanguageToggle />
      </div>
      <div className="relative z-10 flex flex-col items-center gap-8 px-6 text-center">
        <h1 className="font-display text-6xl font-semibold tracking-wide md:text-7xl">
          {t('brand')}
        </h1>
        <p className="text-sm uppercase tracking-[0.25em] text-ash">
          {t('landing.tagline')}
        </p>
        <Link to="/login" className="btn-crow mt-4">
          {t('landing.enter')}
        </Link>
      </div>
    </main>
  )
}

export default Landing
