import { ExternalLink, Scale } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/shared/lib/format'
import { CheckRing } from './check-ring'
import { actStatusChip, actStatusLabel, checkStatusLabel, priorityChip, priorityLabel, scoreLabels } from './levels'
import type { CheckReference, CheckReport } from './schema'

const priorityOrder = { blocking: 0, important: 1, minor: 2, question: 3 } as const

const chip = 'inline-flex h-[18px] shrink-0 items-center rounded-[3px] border px-1.5 text-ui-sm font-medium'

export function ScoreSummary({ report }: { report: CheckReport }) {
  const parts = (Object.keys(scoreLabels) as (keyof typeof scoreLabels)[]).flatMap((key) => {
    const value = report.scores[key]
    return value === null || value === undefined ? [] : [{ key, label: scoreLabels[key], value }]
  })

  return (
    <section aria-label="Оценка документа" className="mt-3.75 border-t border-brand-divider pt-3.75">
      <div className="flex items-center gap-3.5">
        <CheckRing status={report.status} score={report.scores.overall} />
        <div className="min-w-0">
          <p className="text-ui font-semibold text-brand-ink">
            {report.scores.overall} <span className="font-normal text-brand-nav-idle">из 100 баллов</span>
          </p>
          <p className="text-ui text-brand-nav-idle">{checkStatusLabel[report.status]}</p>
        </div>
      </div>

      {parts.length > 0 && (
        <dl className="mt-3 flex flex-col gap-2">
          {parts.map((part) => (
            <div key={part.key}>
              <div className="flex justify-between gap-2 text-ui-sm text-brand-nav-idle">
                <dt>{part.label}</dt>
                <dd className="font-semibold text-brand-ink tabular-nums">{part.value}</dd>
              </div>
              <div aria-hidden className="mt-1 h-1 overflow-hidden rounded-full bg-brand-track">
                <div
                  className={cn(
                    'h-full rounded-full',
                    part.value >= 80 ? 'bg-brand-low-border' : part.value >= 50 ? 'bg-brand-medium-border' : 'bg-brand-high-border',
                  )}
                  style={{ width: `${part.value}%` }}
                />
              </div>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

export function RecommendationsList({ report }: { report: CheckReport }) {
  const items = [...report.recommendations].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])

  if (items.length === 0) return <p className="mt-3.5 text-ui text-brand-nav-idle">Рекомендаций нет — правки не требуются.</p>

  return (
    <ol className="mt-3.5 flex flex-col">
      {items.map((item, index) => (
        <li key={item.id} className={cn('flex gap-3 py-3', index > 0 && 'border-t border-brand-divider')}>
          <span className={cn(chip, 'mt-px text-brand-ink', priorityChip[item.priority])}>{priorityLabel[item.priority]}</span>
          <div className="min-w-0 flex-1 text-ui">
            <p className="text-ui font-medium text-brand-ink">{item.action}</p>
            {item.rationale && <p className="mt-0.5 text-ui text-brand-nav-idle">{item.rationale}</p>}
            {item.suggested_text && (
              <blockquote className="mt-2 rounded-[6px] border-l-2 border-brand-primary bg-brand-row-bg px-3 py-2 text-brand-ink">
                {item.suggested_text}
              </blockquote>
            )}
            {item.requires_legal_review && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-ui-sm font-medium text-brand-medium-text">
                <Scale aria-hidden className="size-3.5" />
                Нужна проверка юриста
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

function referenceName(reference: CheckReference) {
  const head = [reference.act_type, reference.number && `№ ${reference.number}`].filter(Boolean).join(' ')
  const date = reference.date ? `от ${formatDate(reference.date)}` : reference.date_text ? `от ${reference.date_text}` : null
  return [head, date].filter(Boolean).join(' ')
}

export function ReferencesList({ report }: { report: CheckReport }) {
  if (report.references.length === 0) return <p className="mt-3.5 text-ui text-brand-nav-idle">Ссылок на другие акты в документе не найдено.</p>

  return (
    <ul className="mt-3.5 flex flex-col">
      {report.references.map((reference, index) => {
        const status = reference.status ?? (reference.found_in_registry ? 'unknown' : null)
        const isDirect = reference.official_url_kind !== 'search'
        return (
          <li key={reference.id} className={cn('flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:gap-4', index > 0 && 'border-t border-brand-divider')}>
            <div className="min-w-0 flex-1 text-ui">
              <p className="text-ui font-medium text-brand-ink">{referenceName(reference)}</p>
              {(reference.registry_title ?? reference.title) && (
                <p className="mt-0.5 text-ui text-brand-ink">{reference.registry_title ?? reference.title}</p>
              )}
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-ui text-brand-nav-idle">
                {reference.issuer && <span>{reference.issuer}</span>}
                {status ? (
                  <span className={cn(chip, actStatusChip[status])}>{actStatusLabel[status]}</span>
                ) : (
                  <span className={cn(chip, 'border-brand-row-border bg-white text-brand-nav-idle')}>Не найден на портале</span>
                )}
              </p>
              {reference.notes && <p className="mt-1 text-ui-sm text-brand-muted">{reference.notes}</p>}
            </div>
            <a
              href={reference.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 self-start rounded-[6px] px-2 text-ui font-medium text-brand-accent hover:bg-brand-row-selected-bg focus-visible:outline-2 focus-visible:outline-ring sm:h-8"
            >
              <ExternalLink aria-hidden className="size-3.5" />
              {isDirect ? 'Открыть акт' : 'Найти на портале'}
              <span className="sr-only">(откроется в новой вкладке, {reference.source})</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
