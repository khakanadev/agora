import type { CheckState } from './use-document-check'

const stageOrder = [
  { stage: 'start', percent: 0 },
  { stage: 'parsed', percent: 25 },
  { stage: 'parse_quality', percent: 30 },
  { stage: 'structure', percent: 40 },
  { stage: 'requirements', percent: 50 },
  { stage: 'lexical', percent: 60 },
  { stage: 'internal_contradictions', percent: 70 },
  { stage: 'references', percent: 80 },
  { stage: 'external_semantic', percent: 90 },
  { stage: 'scoring', percent: 95 },
  { stage: 'done', percent: 100 },
]

export type SectionKey = 'type' | 'requisites' | 'risks' | 'recommendations'
export type SectionStatus = 'pending' | 'running' | 'done' | 'waiting' | 'skipped' | 'stopped'

const sectionStages: Record<SectionKey, string[]> = {
  type: ['start', 'parsed', 'parse_quality'],
  requisites: ['structure'],
  risks: ['requirements', 'lexical', 'internal_contradictions', 'references', 'external_semantic'],
  recommendations: ['scoring'],
}

export const riskGroups = [
  { label: 'Требования и язык документа', stages: ['requirements', 'lexical'] },
  { label: 'Внутренние противоречия', stages: ['internal_contradictions'] },
  { label: 'Ссылки и сверка с внешними нормами', stages: ['references', 'external_semantic'] },
]

export type AnalysisProgress =
  | { mode: 'upload'; message: string }
  | { mode: 'stages'; position: number; percent: number; message: string; isBlocked: boolean }
  | { mode: 'waiting'; message: string }
  | { mode: 'done' }

function stagePosition(stage: string, percent: number) {
  const index = stageOrder.findIndex((item) => item.stage === stage)
  if (index >= 0) return index
  return stageOrder.reduce((found, item, position) => (item.percent <= percent ? position : found), 0)
}

function position(stage: string) {
  return stageOrder.findIndex((item) => item.stage === stage)
}

export function analysisProgress(state: CheckState): AnalysisProgress | null {
  if (state.status === 'done') return { mode: 'done' }
  const progress = state.status === 'running' ? state.progress : state.status === 'error' ? state.progress : null
  if (!progress) return null
  if (progress.phase === 'upload') return { mode: 'upload', message: 'Загружаем файл' }
  if (progress.phase === 'waiting') return { mode: 'waiting', message: 'Сервер проверяет документ' }
  return {
    mode: 'stages',
    position: stagePosition(progress.stage, progress.percent),
    percent: progress.percent,
    message: progress.message,
    isBlocked: progress.stage === 'blocked',
  }
}

export function sectionStatus(section: SectionKey, progress: AnalysisProgress | null, isStopped: boolean): SectionStatus {
  if (!progress) return 'pending'
  if (progress.mode === 'done') return 'done'
  const status = liveStatus(section, progress)
  if (!isStopped) return status
  if (status === 'running' || status === 'waiting') return 'stopped'
  return status === 'pending' ? 'skipped' : status
}

function liveStatus(section: SectionKey, progress: Exclude<AnalysisProgress, { mode: 'done' }>): SectionStatus {
  if (progress.mode === 'waiting') return 'waiting'
  if (progress.mode === 'upload') return section === 'type' ? 'running' : 'pending'
  if (progress.isBlocked) return section === 'type' ? 'done' : 'skipped'
  const stages = sectionStages[section]
  const first = position(stages[0] ?? '')
  const last = position(stages.at(-1) ?? '')
  if (progress.position < first) return 'pending'
  return progress.position <= last ? 'running' : 'done'
}

export function riskGroupPercent(stages: string[], progress: AnalysisProgress | null) {
  if (!progress) return 0
  if (progress.mode === 'done') return 100
  if (progress.mode !== 'stages') return 0
  const finished = stages.filter((stage) => position(stage) < progress.position).length
  return Math.round((finished / stages.length) * 100)
}

export function isRiskGroupRunning(stages: string[], progress: AnalysisProgress | null) {
  return progress?.mode === 'stages' && stages.some((stage) => position(stage) === progress.position)
}
