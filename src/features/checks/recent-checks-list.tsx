import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { CheckRing } from './check-ring'
import { checkStatusLabel } from './levels'
import { checksHistoryQuery } from './history'

export function RecentChecksList() {
  const history = useQuery(checksHistoryQuery())
  const checks = history.data?.items.slice(0, 10) ?? []

  return (
    <section aria-labelledby="recent-checks-title" className="rounded-[10px] border border-brand-panel-border bg-brand-panel-bg px-4 pt-3 pb-2.5">
      <h2 id="recent-checks-title" className="text-ui-md text-brand-nav-idle">
        Последние проверенные файлы:
      </h2>

      {history.isPending ? (
        <p role="status" className="py-4 text-ui text-brand-muted">Загружаем историю…</p>
      ) : history.isError ? (
        <p role="alert" className="py-4 text-ui text-brand-high-text">
          Не удалось загрузить историю.{' '}
          <button type="button" className="min-h-11 underline" onClick={() => void history.refetch()}>Повторить</button>
        </p>
      ) : checks.length === 0 ? (
        <p className="py-4 text-ui text-brand-muted">Здесь появятся документы, которые вы проверите.</p>
      ) : (
        <ul className="mt-2.75">
          {checks.map((check, index) => (
            <li key={check.review_id} className={cn(index > 0 && 'border-t border-brand-divider')}>
              <Link
                to={`/check/${check.review_id}`}
                aria-label={`${check.title || check.source_file || 'Документ без названия'}. ${checkStatusLabel[check.status]}, ${check.score} из 100`}
                className="group flex min-h-11 items-center gap-3 rounded-md py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span
                  className={cn(
                    'line-clamp-3 min-w-0 flex-1 text-ui leading-4 transition-colors group-hover:text-brand-accent',
                    index === 0 ? 'text-brand-primary' : 'text-brand-muted',
                  )}
                >
                  {check.title || check.source_file || 'Документ без названия'}
                </span>
                <span className="flex w-12 justify-center">
                  <CheckRing status={check.status} score={check.score} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
