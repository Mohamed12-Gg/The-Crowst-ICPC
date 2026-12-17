import { NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { useLang } from '../context/LanguageContext.jsx'
import LanguageToggle from './LanguageToggle.jsx'

const links = {
  trainee: [
    { to: '/trainee', labelKey: 'nav.dashboard' },
    { to: '/trainee/plan', labelKey: 'nav.plan' },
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
    <div className="relative isolate flex min-h-screen flex-col">
      <img
        src="/images/castle-stairs.webp"
        alt=""
        className="pointer-events-none fixed inset-0 -z-10 h-full w-full object-cover opacity-15"
      />

      <header className="flex items-center justify-between border-b border-line bg-surface px-6 py-4">
        <span className="flex items-center gap-3 font-display text-xl tracking-wide">
          <img
            src="/images/quill.webp"
            alt=""
            width="28"
            height="28"
            className="h-7 w-7 rotate-45 object-contain opacity-80 invert"
          />
          {t('brand')}
        </span>

        <nav className="flex items-center gap-6">
          {links[user.role].map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `text-sm uppercase tracking-[0.2em] transition-colors duration-300 ${
                  isActive ? 'text-bone' : 'text-ash hover:text-bone'
                }`
              }
            >
              {t(link.labelKey)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <span dir="ltr" className="hidden text-sm text-ash md:inline">
            {user.email}
          </span>
          <LanguageToggle />
          <button
            onClick={handleLogout}
            className="text-sm uppercase tracking-[0.2em] text-ash transition-colors duration-300 hover:text-bone"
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
