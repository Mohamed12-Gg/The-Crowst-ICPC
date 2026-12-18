import { useCallback, useEffect, useState } from 'react'

// Runs an async function and tracks { data, loading, error }. reload() runs it again.
export function useAsync(fetcher) {
  const [state, setState] = useState({ data: null, loading: true, error: null })

  const run = useCallback(() => {
    fetcher().then(
      (data) => setState({ data, loading: false, error: null }),
      (error) => setState({ data: null, loading: false, error }),
    )
  }, [fetcher])

  useEffect(() => {
    run()
  }, [run])

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    run()
  }, [run])

  return { ...state, reload }
}
