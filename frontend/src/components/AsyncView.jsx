import { Link } from 'react-router'
import { useLang } from '../context/LanguageContext.jsx'

const actionClass =
  'mt-2 rounded-full border border-bone/25 px-6 py-2 text-xs uppercase tracking-[0.2em] text-bone transition-colors duration-300 hover:border-bone/50 hover:bg-steel'

function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-crow bg-steel/40 ${className}`}
    />
  )
}

function StateMessage({ title, body, actionLabel, onAction, actionTo, alert = false }) {
  return (
    <div
      role={alert ? 'alert' : 'status'}
      className="mt-8 flex flex-col items-center gap-3 rounded-crow border border-line bg-surface px-6 py-14 text-center"
    >
      <p className="font-display text-2xl">{title}</p>
      {body && <p className="max-w-md text-sm text-ash">{body}</p>}
      {onAction && (
        <button onClick={onAction} className={actionClass}>
          {actionLabel}
        </button>
      )}
      {actionTo && (
        <Link to={actionTo} className={actionClass}>
          {actionLabel}
        </Link>
      )}
    </div>
  )
}

function AsyncView({
  loading,
  error,
  onRetry,
  empty,
  emptyMessage,
  emptyTo,
  emptyActionLabel,
  children,
}) {
  const { t } = useLang()

  if (loading) {
    return (
      <div role="status" className="mt-8">
        <span className="sr-only">{t('state.loading')}</span>
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="mt-6 h-72" />
      </div>
    )
  }

  if (error) {
    return (
      <StateMessage
        alert
        title={t('state.errorTitle')}
        body={t('state.errorBody')}
        actionLabel={t('state.retry')}
        onAction={onRetry}
      />
    )
  }

  if (empty) {
    return (
      <StateMessage
        title={emptyMessage}
        actionTo={emptyTo}
        actionLabel={emptyActionLabel}
      />
    )
  }

  return children
}

export default AsyncView
