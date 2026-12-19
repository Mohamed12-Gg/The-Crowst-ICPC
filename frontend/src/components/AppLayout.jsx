import { NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useLang } from '../context/LanguageContext.jsx'
import LanguageToggle from './LanguageToggle.jsx'

const links = {
  trainee: [
    { to: '/trainee', labelKey: 'nav.dashboard' },
    { to: '/trainee/plan', labelKey: 'nav.plan' },
    { to: '/trainee/link', labelKey: 'nav.link' },
  ],
  coach: [{ to: '/coach', labelKey: 'nav.team' }],
  admin: [{ to: '/admin', labelKey: 'nav.users' }],
}

function AppLayout() {
  const { user, logout } = useAuth()
  const { t } = useLang()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      <img
        src="/images/castle-stairs.webp"
        alt=""
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full object-cover opacity-15"
      />

      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-line bg-surface px-4 py-3 sm:px-6">
        <span className="flex items-center gap-3 font-display text-xl tracking-wide sm:text-2xl">
          <img
            src="/images/quill.webp"
            alt=""
            width="28"
            height="28"
            className="h-7 w-7 rotate-45 object-contain opacity-90 invert"
          />
          {t('brand')}
        </span>

        <nav className="order-last flex w-full flex-wrap items-center justify-center gap-2 md:order-none md:w-auto">
          {links[user.role].map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `rounded-full px-4 py-2.5 text-sm uppercase tracking-[0.15em] transition-colors duration-300 ${
                  isActive
                    ? 'bg-steel text-bone'
                    : 'text-bone/70 hover:bg-steel/50 hover:text-bone'
                }`
              }
            >
              {t(link.labelKey)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <span dir="ltr" className="hidden text-sm text-bone/60 md:inline">
            {user.email}
          </span>
          <LanguageToggle />
          <button
            onClick={handleLogout}
            className="rounded-full border border-bone/25 px-4 py-2 text-sm uppercase tracking-[0.15em] text-bone/80 transition-colors duration-300 hover:border-bone/50 hover:bg-steel hover:text-bone"
          >
            {t('nav.signOut')}
          </button>
        </div>
      </header>

      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  )
}

export default AppLayout
