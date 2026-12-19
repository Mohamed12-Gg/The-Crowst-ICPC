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

  const topics = useMemo(() => data?.topics ?? [], [data])
  const stats = data?.stats

  const chartTopics = useMemo(
    () => topics.map((topic) => ({ ...topic, label: tr('topic', topic.name) })),
    [topics, tr],
  )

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
        empty={data !== null && topics.length === 0}
        emptyMessage={t('empty.topics')}
        emptyTo="/trainee/link"
        emptyActionLabel={t('link.cta')}
      >
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat label={t('stat.solved')} value={stats?.solved ?? 0} />
          <Stat label={t('stat.attempts')} value={stats?.attempts ?? 0} />
          <Stat
            label={t('stat.rate')}
            value={<span dir="ltr">{stats?.successRate ?? 0}%</span>}
          />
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
