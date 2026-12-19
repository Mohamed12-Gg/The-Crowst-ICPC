import { useState } from 'react'
import { assignCoach, getUsers, setUserRole } from '../api/client.js'
import { useAsync } from '../hooks/useAsync.js'
import { useLang } from '../context/LanguageContext.jsx'
import AsyncView from '../components/AsyncView.jsx'
import Stat from '../components/Stat.jsx'

const selectClass =
  'rounded-full border border-line bg-night px-3 py-2 text-sm text-bone transition-colors duration-300 focus:border-bone focus:outline-none'

function UsersPanel({ initialUsers }) {
  const [users, setUsers] = useState(initialUsers)
  const [actionError, setActionError] = useState('')
  const { t } = useLang()

  // Call the backend first; only update the screen if it accepted the change.
  async function apply(id, changes, request) {
    setActionError('')
    try {
      await request()
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...changes } : u)))
    } catch {
      setActionError('admin.actionError')
    }
  }

  const coaches = users.filter((u) => u.role === 'coach')
  const trainees = users.filter((u) => u.role === 'trainee')

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label={t('stat.users')} value={users.length} />
        <Stat label={t('stat.coaches')} value={coaches.length} />
        <Stat label={t('stat.trainees')} value={trainees.length} />
      </div>

      {actionError && (
        <p
          role="alert"
          className="mt-6 rounded-crow border border-bone/30 bg-surface p-4 text-sm"
        >
          {t(actionError)}
        </p>
      )}

      <section className="mt-6 rounded-crow border border-line bg-surface p-6">
        <h2 className="mb-4 text-xs uppercase tracking-[0.2em] text-ash">
          {t('admin.allUsers')}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-[0.2em] text-ash">
                <th scope="col" className="py-3 text-start font-normal">{t('admin.col.user')}</th>
                <th scope="col" className="py-3 text-start font-normal">{t('admin.col.role')}</th>
                <th scope="col" className="py-3 text-start font-normal">{t('admin.col.coach')}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isAdmin = u.role === 'admin'
                return (
                  <tr key={u.id} className="border-b border-line last:border-0">
                    <td className="py-4">
                      <p className="font-display text-lg">{u.name}</p>
                      <p dir="ltr" className="text-start text-ash">{u.email}</p>
                    </td>

                    <td className="py-4">
                      {isAdmin ? (
                        <span className="text-xs uppercase tracking-[0.15em] text-bone">
                          {t('role.admin')}
                        </span>
                      ) : (
                        <select
                          aria-label={t('admin.roleOf', { name: u.name })}
                          className={selectClass}
                          value={u.role}
                          onChange={(e) =>
                            apply(u.id, { role: e.target.value, coachId: null }, () =>
                              setUserRole(u.id, e.target.value),
                            )
                          }
                        >
                          <option value="trainee">{t('role.trainee')}</option>
                          <option value="coach">{t('role.coach')}</option>
                        </select>
                      )}
                    </td>

                    <td className="py-4">
                      {u.role === 'trainee' ? (
                        <select
                          aria-label={t('admin.coachOf', { name: u.name })}
                          className={selectClass}
                          value={u.coachId ?? ''}
                          onChange={(e) => {
                            const coachId = e.target.value || null
                            apply(u.id, { coachId }, () => assignCoach(u.id, coachId))
                          }}
                        >
                          <option value="">{t('admin.unassigned')}</option>
                          {coaches.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-ash">-</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

function Admin() {
  const { t } = useLang()
  const { data, loading, error, reload } = useAsync(getUsers)

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-4xl font-semibold md:text-5xl">
        {t('admin.title')}
      </h1>
      <p className="mt-2 max-w-xl text-ash">{t('admin.subtitle')}</p>

      <AsyncView
        loading={loading}
        error={error}
        onRetry={reload}
        empty={data !== null && data.length === 0}
        emptyMessage={t('empty.users')}
      >
        <UsersPanel initialUsers={data} />
      </AsyncView>
    </main>
  )
}

export default Admin
