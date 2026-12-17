 import { useAuth } from '../context/AuthContext.jsx'

function Trainee() {
  const { user } = useAuth()
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2">
      <h1 className="font-display text-4xl">Trainee dashboard</h1>
      <p className="text-ash">{user.email}</p>
    </main>
  )
}

export default Trainee