import { Link } from 'react-router'

function Landing() {
  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      <img
        src="/images/raven-lone.webp"
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-60"
      />
      <div className="relative z-10 flex flex-col items-center gap-8 px-6 text-center">
        <h1 className="font-display text-6xl md:text-7xl font-semibold tracking-wide">
          The Crows
        </h1>
        <p className="text-ash text-sm uppercase tracking-[0.25em]">
          The ravens are watching your training
        </p>
        <Link to="/login" className="btn-crow mt-4">
          Enter
        </Link>
      </div>
    </main>
  )
}

export default Landing