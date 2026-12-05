import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, FileText } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { checksHistoryQuery } from './history'

const checkedAt = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

function formatCheckedAt(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : checkedAt.format(date)
}

export function RecentChecksList() {
  const history = useQuery(checksHistoryQuery())
  const checks = history.data?.items.slice(0, 10) ?? []

  return (
    <section aria-labelledby="recent-checks-title" className="rounded-[10px] border border-brand-panel-border bg-brand-panel-bg px-2 pt-3 pb-2">
      <h2 id="recent-checks-title" className="flex items-baseline gap-1.5 px-2 text-ui font-semibold text-brand-ink">
        Последние проверки
        {checks.length > 0 && <span className="font-normal text-brand-muted">· {checks.length}</span>}
      </h2>

      {history.isPending ? (
        <ul aria-busy="true" aria-label="Загрузка истории" className="mt-2 flex flex-col">
          {[0, 1, 2].map((index) => (
            <li key={index} className="flex items-center gap-3 px-2 py-2.5">
              <span className="size-8 shrink-0 rounded-[8px] border border-brand-row-border bg-brand-row-bg" />
              <span className="flex flex-1 flex-col gap-1.5">
                <Skeleton index={index} height={10} width="70%" radius={2} />
                <Skeleton index={index + 3} height={8} width="35%" radius={2} />
              </span>
            </li>
          ))}
        </ul>
      ) : history.isError ? (
        <p role="alert" className="px-2 py-4 text-ui text-brand-high-text">
          Не удалось загрузить историю.{' '}
          <button type="button" className="min-h-11 underline" onClick={() => void history.refetch()}>
            Повторить
          </button>
        </p>
      ) : checks.length === 0 ? (
        <p className="px-2 py-4 text-ui text-brand-muted">Здесь появятся документы, которые вы проверите.</p>
      ) : (
        <ul className="mt-2 flex flex-col">
          {checks.map((check, index) => {
            const title = check.title || check.source_file || 'Документ без названия'
            const meta = [check.title && check.source_file, formatCheckedAt(check.created_at)].filter(Boolean).join(' · ')
            return (
              <li key={check.review_id} className={cn(index > 0 && 'border-t border-brand-divider')}>
                <Link
                  to={`/check/${check.review_id}`}
                  className="group flex min-h-11 items-center gap-3 rounded-[8px] px-2 py-2.5 transition-colors hover:bg-brand-row-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-brand-row-border bg-brand-row-bg text-brand-primary">
                    <FileText className="size-4" strokeWidth={1.75} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="line-clamp-2 text-ui font-medium text-brand-ink transition-colors group-hover:text-brand-accent">{title}</span>
                    {meta && <span className="truncate text-ui-sm text-brand-muted">{meta}</span>}
                  </span>
                  {check.approval_status === 'approved' && (
                    <span className="hidden h-[18px] shrink-0 items-center rounded-[3px] border border-brand-low-border bg-brand-low-bg px-1.5 text-ui-sm font-medium text-brand-low-text sm:inline-flex">
                      Подтверждено
                    </span>
                  )}
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-brand-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
