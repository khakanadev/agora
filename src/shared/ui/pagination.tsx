import { useMediaQuery } from '@astryxdesign/core/hooks'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { media } from '@/shared/lib/breakpoints'

type PaginationProps = {
  page: number
  pageSize: number
  totalItems: number
  onChange: (page: number) => void
  isPending?: boolean
}

type PageItem = number | 'gap-start' | 'gap-end'

function range(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}

function getPageItems(page: number, totalPages: number, siblings = 1): PageItem[] {
  const visible = siblings * 2 + 5
  if (totalPages <= visible) return range(1, totalPages)

  const start = Math.max(page - siblings, 2)
  const end = Math.min(page + siblings, totalPages - 1)
  const hasStartGap = start > 3
  const hasEndGap = end < totalPages - 2

  if (!hasStartGap) return [...range(1, visible - 2), 'gap-end', totalPages]
  if (!hasEndGap) return [1, 'gap-start', ...range(totalPages - (visible - 3), totalPages)]
  return [1, 'gap-start', ...range(start, end), 'gap-end', totalPages]
}

const cell =
  'inline-grid size-11 place-items-center rounded-[8px] px-2 lg:h-[30px] lg:w-auto lg:min-w-[30px] text-ui tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

export function Pagination({ page, pageSize, totalItems, onChange, isPending = false }: PaginationProps) {
  const isDesktop = useMediaQuery(media.desktop)
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalPages <= 1) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalItems)
  const go = (next: number) => next !== page && next >= 1 && next <= totalPages && onChange(next)

  return (
    <nav
      aria-label="Страницы документов"
      aria-busy={isPending || undefined}
      className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between"
    >
      <p className="text-ui text-brand-muted" aria-live="polite">
        {from}–{to} из {totalItems}
      </p>

      <ul className="flex items-center gap-0.5 lg:gap-1.5">
        <li>
          <button
            type="button"
            aria-label="Предыдущая страница"
            disabled={page === 1}
            onClick={() => go(page - 1)}
            className={cn(
              cell,
              'border border-brand-row-border bg-brand-row-bg text-black hover:bg-brand-row-selected-bg',
              'disabled:pointer-events-none disabled:opacity-40',
            )}
          >
            <ChevronLeft aria-hidden className="size-4" strokeWidth={2} />
          </button>
        </li>

        {getPageItems(page, totalPages, isDesktop ? 1 : 0).map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                aria-label={`Страница ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => go(item)}
                className={cn(
                  cell,
                  item === page
                    ? 'bg-brand-primary font-semibold text-white'
                    : 'border border-brand-row-border bg-brand-row-bg text-black hover:bg-brand-row-selected-bg',
                )}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} aria-hidden className={cn(cell, 'text-brand-muted')}>
              …
            </li>
          ),
        )}

        <li>
          <button
            type="button"
            aria-label="Следующая страница"
            disabled={page === totalPages}
            onClick={() => go(page + 1)}
            className={cn(
              cell,
              'border border-brand-row-border bg-brand-row-bg text-black hover:bg-brand-row-selected-bg',
              'disabled:pointer-events-none disabled:opacity-40',
            )}
          >
            <ChevronRight aria-hidden className="size-4" strokeWidth={2} />
          </button>
        </li>
      </ul>
    </nav>
  )
}
