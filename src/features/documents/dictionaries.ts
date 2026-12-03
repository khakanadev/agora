import {
  Construction,
  Cpu,
  DollarSign,
  Ellipsis,
  HeartHandshake,
  Network,
  Newspaper,
  Scale,
  Shield,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import type { DocumentType, Importance } from './schema'

export const importanceOptions: { value: Importance; label: string }[] = [
  { value: 'high', label: 'Важно' },
  { value: 'medium', label: 'Средне' },
  { value: 'low', label: 'Низко' },
]

type TypeOption = {
  value: DocumentType
  label: string
  description: string
  icon: LucideIcon
}

export const typeOptions: TypeOption[] = [
  { value: 'strategic', label: 'Стратегический', description: 'Безопасность, оборона, ЧС, стратегические программы', icon: Shield },
  { value: 'normative', label: 'Нормативный', description: 'Постановления, приказы, порядки, правила, регламенты', icon: Scale },
  { value: 'financial', label: 'Финансовый', description: 'Бюджет, налоги, тарифы, субсидии, ставки', icon: DollarSign },
  { value: 'social', label: 'Социальный', description: 'Льготы, выплаты, поддержка семей, образование, здравоохранение', icon: HeartHandshake },
  { value: 'organizational', label: 'Организационный', description: 'Структура органов, распределение полномочий', icon: Network },
  { value: 'personnel', label: 'Кадровый', description: 'Назначения, увольнения, аттестация, служба', icon: UserRound },
  { value: 'operational', label: 'Операционный', description: 'Строительство, ЖКХ, дороги, транспорт, земля', icon: Construction },
  { value: 'informational', label: 'Информационный', description: 'Новости, разъяснения, отчёты, пресс-релизы', icon: Newspaper },
  { value: 'technical', label: 'Технический', description: 'Оборудование, системы, связь, цифровизация', icon: Cpu },
  { value: 'other', label: 'Иной', description: 'Всё, что не подошло', icon: Ellipsis },
]

export const importanceLabel = Object.fromEntries(importanceOptions.map((option) => [option.value, option.label])) as Record<
  Importance,
  string
>

export const typeMeta = Object.fromEntries(typeOptions.map((option) => [option.value, option])) as Record<DocumentType, TypeOption>

export function isImportance(value: unknown): value is Importance {
  return importanceOptions.some((option) => option.value === value)
}

export function isDocumentType(value: unknown): value is DocumentType {
  return typeOptions.some((option) => option.value === value)
}
