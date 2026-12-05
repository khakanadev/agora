import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type PaginationProps = {
  page: number
  pageSize: number
  totalItems: number
  onChange: (page: number) => void
  isPending?: boolean
}

const maxDots = 7

function visiblePages(page: number, totalPages: number) {
  const count = Math.min(maxDots, totalPages)
  const start = Math.min(Math.max(page - Math.floor(count / 2), 1), totalPages - count + 1)
  return Array.from({ length: count }, (_, index) => start + index)
}

const arrow =
  'inline-grid size-11 place-items-center rounded-full text-brand-nav-idle transition-colors hover:text-brand-accent disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-ring lg:size-[30px]'

export function Pagination({ page, pageSize, totalItems, onChange, isPending = false }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalPages <= 1) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalItems)
  const pages = visiblePages(page, totalPages)
  const first = pages[0] ?? 1
  const last = pages[pages.length - 1] ?? totalPages
  const go = (next: number) => next !== page && next >= 1 && next <= totalPages && onChange(next)

  return (
    <nav aria-label="Страницы документов" aria-busy={isPending || undefined} className="flex justify-center">
      <p className="sr-only" aria-live="polite">
        Страница {page} из {totalPages}, документы {from}–{to} из {totalItems}
      </p>

      <ul className="flex items-center gap-1 lg:gap-3.5">
        <li>
          <button type="button" aria-label="Предыдущая страница" disabled={page === 1} onClick={() => go(page - 1)} className={arrow}>
            <ChevronLeft aria-hidden className="size-4" strokeWidth={2} />
          </button>
        </li>

        <li>
          <ul className="flex items-center">
            {pages.map((item) => {
              const isCurrent = item === page
              const isEdge = (item === first && first > 1) || (item === last && last < totalPages)
              return (
                <li key={item}>
                  <button
                    type="button"
                    aria-label={`Страница ${item}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => go(item)}
                    className="group grid h-11 min-w-8 place-items-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-ring lg:h-6 lg:min-w-4"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'block h-2 rounded-full bg-brand-row-border motion-safe:transition-[width,background-color] motion-safe:duration-300',
                        isCurrent ? 'w-6 bg-brand-accent' : 'w-2 group-hover:bg-brand-control',
                        isEdge && !isCurrent && 'h-1.5 w-1.5',
                      )}
                    />
                  </button>
                </li>
              )
            })}
          </ul>
        </li>

        <li>
          <button
            type="button"
            aria-label="Следующая страница"
            disabled={page === totalPages}
            onClick={() => go(page + 1)}
            className={arrow}
          >
            <ChevronRight aria-hidden className="size-4" strokeWidth={2} />
          </button>
        </li>
      </ul>
    </nav>
  )
}
