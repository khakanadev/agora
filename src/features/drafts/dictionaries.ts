import type { DraftType, Requisites } from './schema'

export const draftTypeOptions: { value: DraftType; label: string }[] = [
  { value: 'government_resolution', label: 'Постановление Правительства' },
  { value: 'government_order', label: 'Распоряжение Правительства' },
  { value: 'governor_decree', label: 'Указ Губернатора' },
  { value: 'governor_order', label: 'Распоряжение Губернатора' },
]

export const testRequisites: Requisites = {
  executorName: 'Иванов Иван Иванович',
  executorPhone: '8 (4012) 00-00-00',
  executorDepartment: 'Министерство финансов Калининградской области',
  signerName: 'И.И. Иванов',
  signerPosition: 'Губернатор Калининградской области',
}
