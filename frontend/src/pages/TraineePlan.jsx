 import { mockWeek, mockRecommendations } from '../data/mockPlan.js'

function TraineePlan() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">Your week</h1>
      <p className="mt-2 max-w-xl text-ash">
        A plan built from your weakest topics, with problems at your level that you
        have not solved yet.
      </p>

      <section className="mt-8">
        <h2 className="mb-4 text-xs uppercase tracking-[0.2em] text-ash">
          Weekly plan
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {mockWeek.map((d) => (
            <div
              key={d.day}
              className={`rounded-crow border border-line p-4 ${
                d.problems === 0 ? 'bg-night' : 'bg-surface'
              }`}
            >
              <p className="text-xs uppercase tracking-[0.2em] text-ash">{d.day}</p>
              <p className="mt-2 font-display text-xl">{d.focus}</p>
              <p className="mt-1 text-sm text-ash">
                {d.problems > 0 ? `${d.problems} problems` : 'No problems'}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-crow border border-line bg-surface p-6">
        <h2 className="mb-2 text-xs uppercase tracking-[0.2em] text-ash">
          Recommended problems
        </h2>
        <ul>
          {mockRecommendations.map((p) => (
            <li
              key={`${p.contestId}${p.index}`}
              className="flex items-center justify-between gap-4 border-b border-line py-4 last:border-0"
            >
              <div>
                <p className="font-display text-xl">{p.name}</p>
                <p className="text-sm text-ash">
                  {p.tag} · {p.rating}
                </p>
              </div>
              <a
                href={`https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-full border border-bone/25 px-5 py-2 text-xs uppercase tracking-[0.2em] text-bone transition-colors duration-300 hover:border-bone/50 hover:bg-steel"
              >
                Solve
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}

export default TraineePlan