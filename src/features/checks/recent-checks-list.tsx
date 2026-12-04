import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { CheckRing } from './check-ring'
import { checkStatusLabel } from './levels'
import { useRecentChecks } from './recent-checks'
import { reportTitle } from './schema'

export function RecentChecksList() {
  const checks = useRecentChecks()

  return (
    <section aria-labelledby="recent-checks-title" className="rounded-[10px] border border-brand-panel-border bg-brand-panel-bg px-4 pt-3 pb-2.5">
      <h2 id="recent-checks-title" className="text-ui-md text-brand-nav-idle">
        Последние проверенные файлы:
      </h2>

      {checks.length === 0 ? (
        <p className="py-4 text-ui text-brand-muted">Здесь появятся документы, которые вы проверите.</p>
      ) : (
        <ul className="mt-2.75">
          {checks.map((check, index) => (
            <li key={check.review_id} className={cn(index > 0 && 'border-t border-brand-divider')}>
              <Link
                to={`/check/${check.review_id}`}
                aria-label={`${reportTitle(check)}. ${checkStatusLabel[check.status]}, ${check.scores.overall} из 100`}
                className="group flex min-h-11 items-center gap-3 rounded-md py-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span
                  className={cn(
                    'line-clamp-3 min-w-0 flex-1 text-ui leading-4 transition-colors group-hover:text-brand-accent',
                    index === 0 ? 'text-brand-primary' : 'text-brand-muted',
                  )}
                >
                  {reportTitle(check)}
                </span>
                <span className="flex w-12 justify-center">
                  <CheckRing status={check.status} score={check.scores.overall} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
