import { useMemo } from 'react'
import { getTopics } from '../api/client.js'
import { useAsync } from '../hooks/useAsync.js'
import { useLang } from '../context/LanguageContext.jsx'
import AsyncView from '../components/AsyncView.jsx'
import WeaknessChart from '../components/WeaknessChart.jsx'
import Stat from '../components/Stat.jsx'

function Trainee() {
  const { lang, t, tr } = useLang()
  const { data, loading, error, reload } = useAsync(getTopics)

  const chartTopics = useMemo(
    () => (data ?? []).map((topic) => ({ ...topic, label: tr('topic', topic.name) })),
    [data, tr],
  )

  const topics = data ?? []
  const solved = topics.reduce((sum, topic) => sum + topic.solved, 0)
  const attempted = topics.reduce((sum, topic) => sum + topic.attempted, 0)
  const rate = attempted ? Math.round((solved / attempted) * 100) : 0

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">
        {t('trainee.title')}
      </h1>
      <p className="mt-2 max-w-xl text-ash">{t('trainee.subtitle')}</p>

      <AsyncView
        loading={loading}
        error={error}
        onRetry={reload}
        empty={data !== null && data.length === 0}
        emptyMessage={t('empty.topics')}
      >
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat label={t('stat.solved')} value={solved} />
          <Stat label={t('stat.attempts')} value={attempted} />
          <Stat label={t('stat.rate')} value={<span dir="ltr">{rate}%</span>} />
        </div>

        <section className="mt-6 rounded-crow border border-line bg-surface p-6">
          <h2 className="mb-4 text-xs uppercase tracking-[0.2em] text-ash">
            {t('trainee.chartTitle')}
          </h2>
          <WeaknessChart
            topics={chartTopics}
            rtl={lang === 'ar'}
            ariaLabel={t('trainee.chartAria')}
          />
        </section>
      </AsyncView>
    </main>
  )
}

export default Trainee
