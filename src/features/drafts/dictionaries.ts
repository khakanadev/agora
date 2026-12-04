import type { DraftType } from './schema'

export const draftTypeOptions: { value: DraftType; label: string }[] = [
  { value: 'government_resolution', label: 'Постановление Правительства' },
  { value: 'government_order', label: 'Распоряжение Правительства' },
  { value: 'governor_decree', label: 'Указ Губернатора' },
  { value: 'governor_order', label: 'Распоряжение Губернатора' },
]

export const requiredFieldLabels: Record<string, string> = {
  title: 'Заголовок',
  clauses: 'Пункты',
  legal_bases: 'Правовые основания',
  signature_block: 'Подпись',
  executor: 'Исполнитель',
}
