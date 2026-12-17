 import { mockTopics } from '../data/mockTrainee.js'
import WeaknessChart from '../components/WeaknessChart.jsx'

function Stat({ label, value }) {
  return (
    <div className="rounded-crow border border-line bg-surface p-5">
      <p className="text-xs uppercase tracking-[0.2em] text-ash">{label}</p>
      <p className="mt-2 font-display text-4xl font-semibold">{value}</p>
    </div>
  )
}

function Trainee() {
  const solved = mockTopics.reduce((sum, t) => sum + t.solved, 0)
  const attempted = mockTopics.reduce((sum, t) => sum + t.attempted, 0)
  const rate = Math.round((solved / attempted) * 100)

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">
        Where you stumble
      </h1>
      <p className="mt-2 max-w-xl text-ash">
        Your weakest topics, ranked. The three brightest bars are where the ravens
        want you to train next.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Solved" value={solved} />
        <Stat label="Attempts" value={attempted} />
        <Stat label="Success rate" value={`${rate}%`} />
      </div>

      <section className="mt-6 rounded-crow border border-line bg-surface p-6">
        <h2 className="mb-4 text-xs uppercase tracking-[0.2em] text-ash">
          Weakness score by topic
        </h2>
        <WeaknessChart topics={mockTopics} />
      </section>
    </main>
  )
}

export default Trainee