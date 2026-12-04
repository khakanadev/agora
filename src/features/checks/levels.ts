import type { ActStatus, CheckStatus, FindingSeverity, RecommendationPriority } from './schema'

type Level = { label: string; importance: string; ring: string; text: string; chip: string }

export const checkLevels: Record<CheckStatus, Level> = {
  blocked: { label: 'Важно', importance: 'Высокая важность', ring: 'stroke-brand-high-border', text: 'text-brand-high-text', chip: 'border-brand-high-border bg-brand-high-bg' },
  needs_work: { label: 'Средне', importance: 'Средняя важность', ring: 'stroke-brand-medium-border', text: 'text-brand-medium-text', chip: 'border-brand-medium-border bg-brand-medium-bg' },
  ready_for_review: { label: 'Низко', importance: 'Низкая важность', ring: 'stroke-brand-low-border', text: 'text-brand-low-text', chip: 'border-brand-low-border bg-brand-low-bg' },
}

export const checkStatusLabel: Record<CheckStatus, string> = {
  blocked: 'Требует серьёзной доработки',
  needs_work: 'Нужны правки',
  ready_for_review: 'Готов к согласованию',
}

export const severityLabel: Record<FindingSeverity, string> = {
  critical: 'Критично',
  major: 'Существенно',
  minor: 'Мелочь',
  info: 'Заметка',
}

export const severityChip: Record<FindingSeverity, string> = {
  critical: 'border-brand-high-border',
  major: 'border-brand-medium-border',
  minor: 'border-brand-type-border',
  info: 'border-brand-row-border',
}

export const priorityLabel: Record<RecommendationPriority, string> = {
  blocking: 'Блокирует',
  important: 'Важно',
  minor: 'Мелочь',
  question: 'Вопрос',
}

export const priorityChip: Record<RecommendationPriority, string> = {
  blocking: 'border-brand-high-border bg-brand-high-bg',
  important: 'border-brand-medium-border bg-brand-medium-bg',
  minor: 'border-brand-type-border bg-brand-type-bg',
  question: 'border-brand-row-border bg-white',
}

export const actStatusLabel: Record<ActStatus, string> = {
  active: 'Действует',
  repealed: 'Утратил силу',
  unknown: 'Статус неизвестен',
}

export const actStatusChip: Record<ActStatus, string> = {
  active: 'border-brand-low-border bg-brand-low-bg text-brand-low-text',
  repealed: 'border-brand-high-border bg-brand-high-bg text-brand-high-text',
  unknown: 'border-brand-row-border bg-white text-brand-nav-idle',
}

export const scoreLabels = {
  structure: 'Структура',
  completeness: 'Полнота',
  language: 'Язык и стиль',
  consistency: 'Непротиворечивость',
  external_compliance: 'Соответствие законодательству',
} as const
