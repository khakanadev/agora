import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { checkReportSchema, type CheckReport } from './schema'

const storageKey = 'agora:recent-checks'
const limit = 10
const listeners = new Set<() => void>()
let snapshot = read()

function read(): CheckReport[] {
  try {
    return z.array(checkReportSchema).parse(JSON.parse(localStorage.getItem(storageKey) ?? '[]'))
  } catch {
    return []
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

export function saveRecentCheck(report: CheckReport) {
  snapshot = [report, ...snapshot.filter((item) => item.review_id !== report.review_id)].slice(0, limit)
  try {
    localStorage.setItem(storageKey, JSON.stringify(snapshot))
  } catch {
    snapshot = snapshot.slice(0, 1)
  }
  listeners.forEach((listener) => listener())
}

export function useRecentChecks() {
  return useSyncExternalStore(subscribe, () => snapshot)
}

export function useRecentCheck(id: string) {
  const checks = useRecentChecks()
  return checks.find((check) => check.review_id === id)
}
