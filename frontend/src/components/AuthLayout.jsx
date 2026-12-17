import { Link } from 'react-router'
import { useLang } from '../context/LanguageContext.jsx'
import LanguageToggle from './LanguageToggle.jsx'

function AuthLayout({ title, subtitle, children }) {
  const { t } = useLang()

  return (
    <main className="relative min-h-screen overflow-hidden">
      <img
        src="/images/ravens-tower.webp"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-40"
      />
      <div className="absolute end-6 top-6 z-20">
        <LanguageToggle />
      </div>
      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-12 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Link
            to="/"
            className="font-display text-xl tracking-wide text-ash transition-colors duration-300 hover:text-bone"
          >
            {t('brand')}
          </Link>
          <h1 className="font-display text-5xl font-semibold md:text-6xl">
            {title}
          </h1>
          <p className="max-w-md text-ash">{subtitle}</p>
        </div>
        {children}
      </div>
    </main>
  )
}

export default AuthLayout
