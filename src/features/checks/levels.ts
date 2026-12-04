import type { ActStatus, FindingSeverity } from './schema'

export const severityLabel: Record<FindingSeverity, string> = {
  critical: 'Критично',
  major: 'Существенно',
  minor: 'Мелочь',
  info: 'Заметка',
}

export const actStatusLabel: Record<ActStatus, string> = {
  active: 'Действует',
  repealed: 'Утратил силу',
  unknown: 'Статус неизвестен',
}
