import { getTeam } from '../api/client.js'
import { useAsync } from '../hooks/useAsync.js'
import { useLang } from '../context/LanguageContext.jsx'
import AsyncView from '../components/AsyncView.jsx'
import Stat from '../components/Stat.jsx'

const SILENT_AFTER_DAYS = 5
// null means the trainee never synced, which counts as silent
const isSilentDays = (days) => days === null || days >= SILENT_AFTER_DAYS

function Coach() {
  const { t, tr } = useLang()
  const { data, loading, error, reload } = useAsync(getTeam)

  function lastSeen(days) {
    if (days === null) return t('time.never')
    if (days === 0) return t('time.today')
    if (days === 1) return t('time.yesterday')
    return t('time.daysAgo', { n: days })
  }

  const team = data ?? []
  const silent = team.filter((s) => isSilentDays(s.lastActiveDays))
  const active = team.length - silent.length
  const sorted = [...team].sort((a, b) => (b.lastActiveDays ?? 9999) - (a.lastActiveDays ?? 9999))

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">
        {t('coach.title')}
      </h1>
      <p className="mt-2 max-w-xl text-ash">{t('coach.subtitle')}</p>

      <AsyncView
        loading={loading}
        error={error}
        onRetry={reload}
        empty={data !== null && data.length === 0}
        emptyMessage={t('empty.team')}
      >
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat label={t('stat.trainees')} value={team.length} />
          <Stat label={t('stat.active')} value={active} />
          <Stat label={t('stat.silent')} value={silent.length} />
        </div>

        {silent.length > 0 && (
          <div
            role="status"
            className="mt-6 rounded-crow border border-bone/30 bg-surface p-5"
          >
            <p className="font-display text-xl">
              {silent.length === 1
                ? t('coach.alertOne')
                : t('coach.alertMany', { n: silent.length })}
            </p>
            <p className="mt-1 text-sm text-ash">
              {silent.map((s) => s.name).join(t('list.separator'))}
            </p>
          </div>
        )}

        <section className="mt-6 rounded-crow border border-line bg-surface p-6">
          <h2 className="mb-4 text-xs uppercase tracking-[0.2em] text-ash">
            {t('coach.tableTitle')}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-start text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-[0.2em] text-ash">
                  <th scope="col" className="py-3 text-start font-normal">{t('coach.col.trainee')}</th>
                  <th scope="col" className="py-3 text-start font-normal">{t('coach.col.solved')}</th>
                  <th scope="col" className="py-3 text-start font-normal">{t('coach.col.last')}</th>
                  <th scope="col" className="py-3 text-start font-normal">{t('coach.col.weakest')}</th>
                  <th scope="col" className="py-3 text-start font-normal">{t('coach.col.status')}</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((s) => {
                  const isSilent = isSilentDays(s.lastActiveDays)
                  return (
                    <tr key={s.id} className="border-b border-line last:border-0">
                      <td className="py-4">
                        <p className="font-display text-lg">{s.name}</p>
                        <p dir="ltr" className="text-start text-ash">{s.handle}</p>
                      </td>
                      <td className="py-4">{s.solvedWeek}</td>
                      <td className="py-4 text-ash">{lastSeen(s.lastActiveDays)}</td>
                      <td className="py-4">{tr('topic', s.weakest)}</td>
                      <td className="py-4">
                        <span
                          className={`inline-block rounded-full border px-3 py-1 text-xs uppercase tracking-[0.15em] ${
                            isSilent
                              ? 'border-bone/40 text-bone'
                              : 'border-line text-ash'
                          }`}
                        >
                          {isSilent ? t('status.silent') : t('status.onTrack')}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </AsyncView>
    </main>
  )
}

export default Coach
