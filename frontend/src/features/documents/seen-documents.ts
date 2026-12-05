import { useCallback, useSyncExternalStore } from 'react'
import { z } from 'zod'

const storageKey = 'agora:seen-documents'
const listeners = new Set<() => void>()
let snapshot = read()

function read(): ReadonlySet<string> {
  try {
    return new Set(z.array(z.string()).parse(JSON.parse(localStorage.getItem(storageKey) ?? '[]')))
  } catch {
    return new Set()
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey) return
    snapshot = read()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useSeenDocuments() {
  const seen = useSyncExternalStore(subscribe, () => snapshot)

  const markSeen = useCallback((ids: string[]) => {
    if (ids.every((id) => snapshot.has(id))) return
    snapshot = new Set([...snapshot, ...ids])
    try {
      localStorage.setItem(storageKey, JSON.stringify([...snapshot]))
    } catch {
      listeners.forEach((listener) => listener())
      return
    }
    listeners.forEach((listener) => listener())
  }, [])

  return [seen, markSeen] as const
}
