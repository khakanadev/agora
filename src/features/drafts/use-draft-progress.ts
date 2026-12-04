import { useEffect, useState } from 'react'
import type { DraftProgress } from './draft-socket'

const rampMs = 15_000
const ceiling = 99

export function useDraftProgress(isActive: boolean) {
  const [progress, setProgress] = useState<DraftProgress & { startedAt: number }>({ message: '', percent: 0, startedAt: 0 })
  const [now, setNow] = useState(0)

  useEffect(() => {
    if (!isActive) return
    const timer = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(timer)
  }, [isActive])

  const ramp = Math.round((Math.max(0, now - progress.startedAt) / rampMs) * ceiling)
  const percent = Math.min(ceiling, Math.max(progress.percent, ramp))

  return {
    percent,
    start: (message: string) => setProgress({ message, percent: 0, startedAt: Date.now() }),
    update: ({ message, percent }: DraftProgress) => setProgress((current) => ({ ...current, message, percent })),
    label: (fallback: string) => `${progress.message || fallback} · ${percent}%`,
  }
}
