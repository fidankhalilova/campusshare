import { useEffect, useState } from 'react'

// Returns `value` only after it has stopped changing for `delay` ms.
// Use it before fetching, so typing "camera" sends one request, not six.
export default function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer) // cancel the pending update if value changes again
  }, [value, delay])

  return debounced
}
