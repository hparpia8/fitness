import { liveQuery } from 'dexie'
import { useEffect, useState } from 'react'

interface Live<T> {
  data: T | undefined
  error: unknown
}

/** Subscribes to an IndexedDB query. `query` must be a stable function. */
export function useLive<T>(query: () => Promise<T>): Live<T> {
  const [state, setState] = useState<Live<T>>({ data: undefined, error: undefined })
  useEffect(() => {
    const subscription = liveQuery(query).subscribe({
      next: (data) => setState({ data, error: undefined }),
      error: (error: unknown) => setState((previous) => ({ ...previous, error })),
    })
    return () => subscription.unsubscribe()
  }, [query])
  return state
}
