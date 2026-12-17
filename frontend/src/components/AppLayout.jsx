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
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-line bg-surface px-6 py-4">
        <span className="font-display text-xl tracking-wide">The Crows</span>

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