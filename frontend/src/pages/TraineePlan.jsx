import { getPlan } from '../api/client.js'
import { useAsync } from '../hooks/useAsync.js'
import { useLang } from '../context/LanguageContext.jsx'
import AsyncView from '../components/AsyncView.jsx'

function TraineePlan() {
  const { t, tr } = useLang()
  const { data, loading, error, reload } = useAsync(getPlan)

  const week = data?.week ?? []
  const recommendations = data?.recommendations ?? []

  // a plan day's focus is either a topic or a special label like "Rest"
  const focusLabel = (focus) => tr('topic', tr('focus', focus))

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">
        {t('plan.title')}
      </h1>
      <p className="mt-2 max-w-xl text-ash">{t('plan.subtitle')}</p>

      <AsyncView
        loading={loading}
        error={error}
        onRetry={reload}
        empty={data !== null && week.length === 0 && recommendations.length === 0}
        emptyMessage={t('empty.plan')}
        emptyTo="/trainee/link"
        emptyActionLabel={t('link.cta')}
      >
        <section className="mt-8">
          <h2 className="mb-4 text-xs uppercase tracking-[0.2em] text-ash">
            {t('plan.weekly')}
          </h2>
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            {week.map((d) => (
              <div
                key={d.day}
                className={`rounded-crow border border-line p-4 ${
                  d.problems === 0 ? 'bg-night' : 'bg-surface'
                }`}
              >
                <p className="text-xs uppercase tracking-[0.2em] text-ash">
                  {tr('day', d.day)}
                </p>
                <p className="mt-2 font-display text-xl">{focusLabel(d.focus)}</p>
                <p className="mt-1 text-sm text-ash">
                  {d.problems > 0
                    ? t('plan.problems', { n: d.problems })
                    : t('plan.noProblems')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-crow border border-line bg-surface p-6">
          <h2 className="mb-2 text-xs uppercase tracking-[0.2em] text-ash">
            {t('plan.recommended')}
          </h2>
          <ul>
            {recommendations.map((p) => (
              <li
                key={`${p.contestId}${p.index}`}
                className="flex items-center justify-between gap-4 border-b border-line py-4 last:border-0"
              >
                <div>
                  <p dir="ltr" className="text-start font-display text-xl">
                    {p.name}
                  </p>
                  <p className="text-sm text-ash">
                    {tr('topic', p.tag)} · {p.rating}
                  </p>
                </div>
                <a
                  href={`https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-full border border-bone/25 px-5 py-2 text-xs uppercase tracking-[0.2em] text-bone transition-colors duration-300 hover:border-bone/50 hover:bg-steel"
                >
                  {t('plan.solve')}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </AsyncView>
    </main>
  )
}

export default TraineePlan
