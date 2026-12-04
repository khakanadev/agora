import type { CheckStatus, FindingSeverity } from './schema'

type Level = { label: string; ring: string; text: string; chip: string }

export const checkLevels: Record<CheckStatus, Level> = {
  blocked: { label: 'Важно', ring: 'stroke-brand-high-border', text: 'text-brand-high-text', chip: 'border-brand-high-border bg-brand-high-bg' },
  needs_work: { label: 'Средне', ring: 'stroke-brand-medium-border', text: 'text-brand-medium-text', chip: 'border-brand-medium-border bg-brand-medium-bg' },
  ready_for_review: { label: 'Низко', ring: 'stroke-brand-low-border', text: 'text-brand-low-text', chip: 'border-brand-low-border bg-brand-low-bg' },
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
