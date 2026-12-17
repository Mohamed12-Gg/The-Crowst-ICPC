import { Link } from 'react-router'

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <img
        src="/images/ravens-tower.webp"
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-40"
      />
      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-12 md:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Link
            to="/"
            className="font-display text-xl tracking-wide text-ash transition-colors duration-300 hover:text-bone"
          >
            The Crows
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
