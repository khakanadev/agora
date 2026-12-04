import { ExternalLink, Scale } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/shared/lib/format'
import { actStatusLabel, severityLabel } from './levels'
import type { ReportIssue } from './report-details'
import type { CheckFinding, CheckRecommendation, CheckReference, CheckReport } from './schema'
import { withoutServiceCodes } from './service-codes'



const severityTone = {
  critical: { dot: 'bg-brand-high-border', text: 'text-brand-high-text' },
  major: { dot: 'bg-brand-medium-border', text: 'text-brand-medium-text' },
  minor: { dot: 'bg-brand-type-border', text: 'text-brand-muted' },
  info: { dot: 'bg-brand-row-border', text: 'text-brand-muted' },
} as const

export function IssuesList({ issues }: { issues: ReportIssue[] }) {
  if (issues.length === 0) {
    return <p className="mt-3 text-ui text-brand-ink">Ошибки не обнаружены — документ можно отправлять на согласование.</p>
  }

  return (
    <ol className="mt-3 flex flex-col gap-3">
      {issues.map((issue, index) => (
        <li key={issue.id} className="flex gap-3 rounded-[10px] border border-brand-row-border bg-white p-4 text-ui">
          <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-row-selected-bg text-ui font-semibold text-brand-primary tabular-nums">
            {index + 1}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2 pt-0.5">
            {issue.finding ? <FindingBody finding={issue.finding} /> : <p className="font-semibold text-brand-ink">Рекомендация</p>}
            <FixBlock finding={issue.finding} recommendations={issue.recommendations} />
          </div>
        </li>
      ))}
    </ol>
  )
}

function FindingBody({ finding }: { finding: CheckFinding }) {
  const quote = finding.evidence.find((item) => item.quote.trim())
  const tone = severityTone[finding.severity]

  return (
    <>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-semibold text-brand-ink">{withoutServiceCodes(finding.title)}</span>
        <span className={cn('inline-flex items-center gap-1.5 text-ui-sm font-medium', tone.text)}>
          <span aria-hidden className={cn('size-1.5 rounded-full', tone.dot)} />
          {severityLabel[finding.severity]}
        </span>
      </p>
      {finding.explanation && <p className="text-ui text-brand-nav-idle">{withoutServiceCodes(finding.explanation)}</p>}
      {quote && (
        <figure className="border-l-2 border-brand-divider pl-3">
          <blockquote className="line-clamp-2 text-ui text-brand-nav-idle italic">{quote.quote.replace(/\s+/g, ' ').trim()}</blockquote>
          {quote.page_from && <figcaption className="text-ui-sm text-brand-muted">стр. {quote.page_from}</figcaption>}
        </figure>
      )}
    </>
  )
}

function FixBlock({ finding, recommendations }: { finding: CheckFinding | null; recommendations: CheckRecommendation[] }) {
  const items = recommendations.length > 0 ? recommendations : finding?.recommendation ? [null] : []
  if (items.length === 0) return null

  return (
    <div className="mt-1 flex flex-col gap-2 rounded-[8px] bg-brand-row-bg px-3 py-2.5">
      <p className="text-ui-sm font-semibold text-brand-primary">Как исправить</p>
      {items.map((recommendation, index) =>
        recommendation ? (
          <div key={recommendation.id} className="flex flex-col gap-1">
            <p className="text-ui font-medium text-brand-ink">{withoutServiceCodes(recommendation.action)}</p>
            {recommendation.rationale && <p className="text-ui text-brand-nav-idle">{withoutServiceCodes(recommendation.rationale)}</p>}
            {recommendation.suggested_text && (
              <blockquote className="mt-1 rounded-[6px] border-l-2 border-brand-low-border bg-white px-3 py-2 text-ui text-brand-ink">
                <span className="mb-0.5 block text-ui-sm text-brand-muted">Предлагаемая редакция</span>
                {recommendation.suggested_text}
              </blockquote>
            )}
            {recommendation.requires_legal_review && (
              <p className="inline-flex items-center gap-1.5 text-ui-sm font-medium text-brand-medium-text">
                <Scale aria-hidden className="size-3.5" />
                Нужна проверка юриста
              </p>
            )}
          </div>
        ) : (
          <p key={index} className="text-ui font-medium text-brand-ink">
            {withoutServiceCodes(finding?.recommendation ?? '')}
          </p>
        ),
      )}
    </div>
  )
}

function referenceName(reference: CheckReference) {
  const head = [reference.act_type, reference.number && `№ ${reference.number}`].filter(Boolean).join(' ')
  const date = reference.date ? `от ${formatDate(reference.date)}` : reference.date_text ? `от ${reference.date_text}` : null
  return [head, date].filter(Boolean).join(' ')
}

export function ReferencesList({ report }: { report: CheckReport }) {
  if (report.references.length === 0) return <p className="mt-2 text-ui text-brand-nav-idle">Ссылок на другие акты нет.</p>

  return (
    <ul className="mt-1 flex flex-col divide-y divide-brand-divider">
      {report.references.map((reference) => {
        const status = reference.status ?? (reference.found_in_registry ? 'unknown' : null)
        const name = reference.registry_title ?? reference.title
        return (
          <li key={reference.id}>
            <a
              href={reference.official_url}
              target="_blank"
              rel="noopener noreferrer"
              title={name ?? undefined}
              className="group flex min-h-11 items-start gap-2 rounded-[6px] py-2.5 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-ui font-medium text-brand-ink group-hover:text-brand-accent">{referenceName(reference)}</span>
                {name && <span className="truncate text-ui-sm text-brand-muted">{name}</span>}
                <span className={cn('text-ui-sm', status ? actStatusText[status] : 'text-brand-muted')}>{status ? actStatusLabel[status] : 'Не найден на портале'}</span>
              </span>
              <ExternalLink aria-hidden className="mt-1 size-3.5 shrink-0 text-brand-muted group-hover:text-brand-accent" />
              <span className="sr-only">(откроется в новой вкладке)</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}

const actStatusText = {
  active: 'text-brand-low-text',
  repealed: 'text-brand-high-text',
  unknown: 'text-brand-muted',
} as const
