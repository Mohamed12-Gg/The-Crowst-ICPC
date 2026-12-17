 import { NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'

const links = {
  trainee: [
    { to: '/trainee', label: 'Dashboard' },
    { to: '/trainee/plan', label: 'Plan' },
  ],
  coach: [{ to: '/coach', label: 'Team' }],
  admin: [{ to: '/admin', label: 'Users' }],
}

function AppLayout() {
  const { user, logout } = useAuth()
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
          The Crows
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
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-ash md:inline">{user.email}</span>
          <button
            onClick={handleLogout}
            className="text-sm uppercase tracking-[0.2em] text-ash transition-colors duration-300 hover:text-bone"
          >
            Sign out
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