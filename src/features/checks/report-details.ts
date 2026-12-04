import { env } from '@/shared/config/env'
import type { CheckFinding, CheckReport, DocumentType, FindingSeverity } from './schema'

const documentKinds: Record<DocumentType, { kind: string; family: string; chip: string }> = {
  government_resolution: { kind: 'Постановление Правительства', family: 'Нормативный правовой акт', chip: 'Нормативный' },
  governor_decree: { kind: 'Указ Губернатора', family: 'Нормативный правовой акт', chip: 'Нормативный' },
  government_order: { kind: 'Распоряжение Правительства', family: 'Распорядительный акт', chip: 'Распорядительный' },
  governor_order: { kind: 'Распоряжение Губернатора', family: 'Распорядительный акт', chip: 'Распорядительный' },
}

const severityOrder: FindingSeverity[] = ['critical', 'major', 'minor', 'info']

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}

function clean(value: string | null | undefined) {
  const text = value?.replace(/\s+/g, ' ').trim()
  return text || null
}

export function documentTypeParts(report: CheckReport) {
  const { document_type: type, type_confidence: confidence, metadata } = report.document
  const known = type ? documentKinds[type] : null
  const printed = clean(metadata.printed_kind)
  return {
    family: known?.family ?? 'Тип акта не определён',
    kind: known?.kind ?? (printed ? capitalize(printed) : 'Вид акта не найден'),
    confidence: `Уверенность ${Math.round(confidence * 100)}%`,
  }
}

export function documentTypeChip(report: CheckReport) {
  const { document_type: type, metadata } = report.document
  if (type) return documentKinds[type].chip
  const printed = clean(metadata.printed_kind)
  return printed ? capitalize(printed) : 'Тип не определён'
}

export type Requisite = { label: string; value: string; isFound: boolean }

export function requisites(report: CheckReport): Requisite[] {
  const { metadata } = report.document
  const field = (label: string, value: string | null | undefined, missing: string) => {
    const text = clean(value)
    return { label, value: text ?? missing, isFound: Boolean(text) }
  }
  return [
    field('Номер документа', metadata.registration_number, 'Не найден'),
    field('Дата принятия', metadata.document_date, 'Не найдена'),
    field('Орган власти', metadata.issuer, 'Не найден'),
  ]
}

export function signature(report: CheckReport): Requisite {
  const isMissing = report.findings.some((finding) => finding.type === 'SIGNATURE_MISSING')
  return { label: 'Подпись', value: isMissing ? 'Не обнаружена' : 'Обнаружена', isFound: !isMissing }
}

export function sortedFindings(report: CheckReport) {
  return [...report.findings].sort((a, b) => severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity))
}

export function findingPage(finding: CheckFinding) {
  return finding.evidence.find((item) => item.page_from)?.page_from ?? null
}

const draftFindingLimit = 15

export function draftSearchParams(report: CheckReport) {
  const title = clean(report.document.metadata.title)
  const findings = sortedFindings(report).filter((finding) => finding.severity !== 'info').slice(0, draftFindingLimit)
  const lines = [
    title ? `Подготовь исправленную редакцию документа «${title}».` : 'Подготовь исправленную редакцию проверенного документа.',
    ...(findings.length > 0
      ? ['Устрани замечания проверки:', ...findings.map((finding) => `— ${finding.title}${finding.recommendation ? `: ${finding.recommendation}` : ''}`)]
      : []),
  ]
  const params = new URLSearchParams({ prompt: lines.join('\n') })
  if (report.document.document_type) params.set('type', report.document.document_type)
  return params
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export async function downloadReportJson(report: CheckReport) {
  const filename = `review-${report.review_id}.json`
  const response = await fetch(new URL(`/api/v1/checks/${encodeURIComponent(report.review_id)}/json`, env.VITE_API_URL ?? window.location.origin)).catch(() => null)
  if (response?.ok) return saveBlob(await response.blob(), filename)
  saveBlob(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }), filename)
}
