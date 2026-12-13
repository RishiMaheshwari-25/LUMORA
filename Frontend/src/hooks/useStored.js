import { useEffect, useState } from 'react'

// useState that survives reloads.
export function useStored(key, initial, storage = localStorage) {
  const [value, setValue] = useState(() => {
    try {
      const raw = storage.getItem(key)
      return raw === null ? initial : JSON.parse(raw)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { storage.setItem(key, JSON.stringify(value)) } catch { /* storage unavailable */ }
  }, [key, value, storage])
  return [value, setValue]
}
