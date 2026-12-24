import { useEffect, useRef, useState } from 'react'

// Generic "load something from the API" hook (T09, T11, T15).
//   fetcher(signal) -> Promise<data>   e.g. (signal) => api.get('/users/me', undefined, signal)
//   deps            values that identify WHAT is loaded (e.g. [userId, listingId])
// Returns { data, error, loading, reload }.
//  - When deps change, the old data is dropped and `loading` is true.
//  - reload() fetches again but keeps the old data visible while it runs.
//  - The request is aborted when deps change or the component unmounts.
export default function useResource(fetcher, deps) {
  const [reloadCount, setReloadCount] = useState(0)
  const depKey = JSON.stringify(deps)
  const requestKey = `${depKey}#${reloadCount}`
  const [result, setResult] = useState({ depKey: null, requestKey: null, data: null, error: null })

  // Always call the latest fetcher without making it an effect dependency.
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  useEffect(() => {
    const controller = new AbortController()
    fetcherRef.current(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ depKey, requestKey, data, error: null })
      })
      .catch((error) => {
        if (error.name === 'AbortError' || controller.signal.aborted) return
        setResult({ depKey, requestKey, data: null, error })
      })
    return () => controller.abort()
  }, [depKey, requestKey])

  const sameEntity = result.depKey === depKey
  return {
    data: sameEntity ? result.data : null,
    error: sameEntity ? result.error : null,
    loading: result.requestKey !== requestKey,
    reload: () => setReloadCount((n) => n + 1),
  }
}
