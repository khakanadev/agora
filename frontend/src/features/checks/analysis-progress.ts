import type { CheckState } from './use-document-check'

export type AnalysisProgress =
  | { mode: 'upload'; message: string }
  | { mode: 'stages'; percent: number; message: string }
  | { mode: 'waiting'; message: string }
  | { mode: 'done' }

export function analysisProgress(state: CheckState): AnalysisProgress | null {
  if (state.status === 'done') return { mode: 'done' }
  const progress = state.status === 'running' ? state.progress : state.status === 'error' ? state.progress : null
  if (!progress) return null
  if (progress.phase === 'upload') return { mode: 'upload', message: 'Загружаем файл' }
  if (progress.phase === 'waiting') return { mode: 'waiting', message: 'Сервер проверяет документ' }
  return { mode: 'stages', percent: progress.percent, message: progress.message }
}
