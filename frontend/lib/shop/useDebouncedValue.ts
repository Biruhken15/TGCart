import { useState, useEffect } from "react"

/**
 * Custom hook that debounces a value.
 * Returns the debounced value, which only updates after the delay has passed
 * without the source value changing. Used to avoid hammering the API on every
 * keystroke when searching.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => clearTimeout(handler)
  }, [value, delay])

  return debouncedValue
}
