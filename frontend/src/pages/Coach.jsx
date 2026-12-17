 import { mockTeam } from '../data/mockTeam.js'
import Stat from '../components/Stat.jsx'

const SILENT_AFTER_DAYS = 5

function lastSeen(days) {
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days} days ago`
}

function Coach() {
  const silent = mockTeam.filter((s) => s.lastActiveDays >= SILENT_AFTER_DAYS)
  const active = mockTeam.length - silent.length
  const sorted = [...mockTeam].sort((a, b) => b.lastActiveDays - a.lastActiveDays)

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">Your team</h1>
      <p className="mt-2 max-w-xl text-ash">
        Who is training, who has gone quiet, and where each of them stumbles.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Trainees" value={mockTeam.length} />
        <Stat label="Active" value={active} />
        <Stat label="Silent" value={silent.length} />
      </div>

      {silent.length > 0 && (
        <div
          role="status"
          className="mt-6 rounded-crow border border-bone/30 bg-surface p-5"
        >
          <p className="font-display text-xl">
            {silent.length} {silent.length === 1 ? 'student' : 'students'} went
            silent this week
          </p>
          <p className="mt-1 text-sm text-ash">
            {silent.map((s) => s.name).join(', ')}
          </p>
        </div>
      )}

      <section className="mt-6 rounded-crow border border-line bg-surface p-6">
        <h2 className="mb-4 text-xs uppercase tracking-[0.2em] text-ash">
          Team activity
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-[0.2em] text-ash">
                <th scope="col" className="py-3 text-start font-normal">Trainee</th>
                <th scope="col" className="py-3 text-start font-normal">Solved this week</th>
                <th scope="col" className="py-3 text-start font-normal">Last active</th>
                <th scope="col" className="py-3 text-start font-normal">Weakest topic</th>
                <th scope="col" className="py-3 text-start font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s) => {
                const isSilent = s.lastActiveDays >= SILENT_AFTER_DAYS
                return (
                  <tr key={s.id} className="border-b border-line last:border-0">
                    <td className="py-4">
                      <p className="font-display text-lg">{s.name}</p>
                      <p className="text-ash">{s.handle}</p>
                    </td>
                    <td className="py-4">{s.solvedWeek}</td>
                    <td className="py-4 text-ash">{lastSeen(s.lastActiveDays)}</td>
                    <td className="py-4">{s.weakest}</td>
                    <td className="py-4">
                      <span
                        className={`inline-block rounded-full border px-3 py-1 text-xs uppercase tracking-[0.15em] ${
                          isSilent
                            ? 'border-bone/40 text-bone'
                            : 'border-line text-ash'
                        }`}
                      >
                        {isSilent ? 'Silent' : 'On track'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

export default Coach