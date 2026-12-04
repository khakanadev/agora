import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckError, runCheck, type CheckProgress } from './check-socket'
import { saveRecentCheck } from './recent-checks'
import type { CheckReport } from './schema'

const maxBytes = 50 * 1024 * 1024

export type CheckState =
  | { status: 'idle' }
  | { status: 'running'; file: File; progress: CheckProgress }
  | { status: 'done'; file: File; report: CheckReport }
  | { status: 'error'; file: File; message: string }

function validate(file: File) {
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'Нужен файл в формате PDF'
  if (file.size === 0) return 'Файл пустой'
  if (file.size > maxBytes) return 'Файл больше 50 МБ'
  return null
}

export function useDocumentCheck() {
  const [state, setState] = useState<CheckState>({ status: 'idle' })
  const controller = useRef<AbortController | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  const start = useCallback(async (file: File) => {
    controller.current?.abort()
    const problem = validate(file)
    if (problem) {
      setState({ status: 'error', file, message: problem })
      return
    }

    const current = new AbortController()
    controller.current = current
    setState({ status: 'running', file, progress: { phase: 'upload', loaded: 0, total: file.size } })

    try {
      const report = await runCheck(file, (progress) => setState({ status: 'running', file, progress }), current.signal)
      saveRecentCheck(report)
      setState({ status: 'done', file, report })
    } catch (error) {
      if (current.signal.aborted) return
      setState({ status: 'error', file, message: error instanceof CheckError ? error.message : 'Не удалось проверить файл' })
    }
  }, [])

  const reset = useCallback(() => {
    controller.current?.abort()
    controller.current = null
    setState({ status: 'idle' })
  }, [])

  return { state, start, reset }
}
