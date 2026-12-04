import { env } from '@/shared/config/env'
import type { CheckFinding, CheckRecommendation, CheckReport, FindingSeverity } from './schema'

const severityOrder: FindingSeverity[] = ['critical', 'major', 'minor', 'info']

const hiddenSeverities = new Set(['info', 'minor'])

export function sortedFindings(report: CheckReport) {
  return report.findings.filter((finding) => !hiddenSeverities.has(finding.severity)).sort((a, b) => severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity))
}

export function visibleRecommendations(report: CheckReport) {
  const order = { blocking: 0, important: 1, minor: 2, question: 3 } as const
  return report.recommendations.filter((item) => item.priority !== 'minor').sort((a, b) => order[a.priority] - order[b.priority])
}

export type ReportIssue = { id: string; finding: CheckFinding | null; recommendations: CheckRecommendation[] }

function linkedTo(recommendation: CheckRecommendation, findingId: string) {
  return recommendation.finding_id === findingId || recommendation.finding_ids.includes(findingId)
}

export function reportIssues(report: CheckReport): ReportIssue[] {
  const findings = sortedFindings(report)
  const recommendations = visibleRecommendations(report)
  const linked = findings.map((finding) => ({
    id: finding.id,
    finding,
    recommendations: recommendations.filter((recommendation) => linkedTo(recommendation, finding.id)),
  }))
  const used = new Set(linked.flatMap((issue) => issue.recommendations.map((recommendation) => recommendation.id)))
  const loose = recommendations
    .filter((recommendation) => !used.has(recommendation.id) && !report.findings.some((finding) => linkedTo(recommendation, finding.id)))
    .map((recommendation) => ({ id: recommendation.id, finding: null, recommendations: [recommendation] }))
  return [...linked, ...loose]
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
