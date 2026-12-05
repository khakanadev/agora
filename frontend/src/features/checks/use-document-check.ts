import { useSyncExternalStore } from 'react'
import { queryClient } from '@/app/query-client'
import { haptic } from '@/shared/platform/platform'
import { CheckError, runCheck, type CheckProgress } from './check-socket'
import { saveRecentCheck } from './recent-checks'
import type { CheckReport } from './schema'

const maxBytes = 50 * 1024 * 1024

export type CheckState =
  | { status: 'idle' }
  | { status: 'ready'; file: File }
  | { status: 'running'; file: File; progress: CheckProgress }
  | { status: 'done'; file: File; report: CheckReport }
  | { status: 'error'; file: File; message: string; progress?: CheckProgress }

const listeners = new Set<() => void>()
let state: CheckState = { status: 'idle' }
let controller: AbortController | null = null

function setState(next: CheckState) {
  state = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function validate(file: File) {
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'Нужен файл в формате PDF'
  if (file.size === 0) return 'Файл пустой'
  if (file.size > maxBytes) return 'Файл больше 50 МБ'
  return null
}

function lastProgress() {
  return state.status === 'running' ? state.progress : undefined
}

function abortRun() {
  controller?.abort()
  controller = null
}

export function selectFile(file: File) {
  abortRun()
  const problem = validate(file)
  setState(problem ? { status: 'error', file, message: problem } : { status: 'ready', file })
}

export async function startCheck() {
  if (state.status !== 'ready' && state.status !== 'error') return
  const { file } = state
  if (validate(file)) return

  abortRun()
  const current = new AbortController()
  controller = current
  setState({ status: 'running', file, progress: { phase: 'upload', loaded: 0, total: file.size } })

  const onProgress = (progress: CheckProgress) => {
    if (current.signal.aborted || state.status !== 'running') return
    if (progress.phase === 'upload' && state.progress.phase !== 'upload') return
    setState({ status: 'running', file, progress })
  }

  try {
    const report = await runCheck(file, onProgress, current.signal)
    if (current.signal.aborted) return
    saveRecentCheck(report)
    queryClient.setQueryData(['checks', 'report', report.review_id], report)
    void queryClient.invalidateQueries({ queryKey: ['checks', 'history'] })
    setState({ status: 'done', file, report })
    haptic('success')
  } catch (error) {
    if (current.signal.aborted) return
    const message = error instanceof CheckError ? error.message : 'Не удалось проверить файл'
    setState({ status: 'error', file, message, progress: lastProgress() })
    haptic('error')
  } finally {
    if (controller === current) controller = null
  }
}

export function cancelCheck() {
  abortRun()
  if (state.status === 'idle') return
  setState(validate(state.file) ? { status: 'idle' } : { status: 'ready', file: state.file })
}

export function clearCheck() {
  abortRun()
  setState({ status: 'idle' })
}

export function useDocumentCheck() {
  return useSyncExternalStore(subscribe, () => state)
}
