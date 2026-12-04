import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useQuery } from '@tanstack/react-query'
import { formatDate } from '@/shared/lib/format'
import { draftTypeOptions } from './dictionaries'
import { recentDraftsQuery } from './queries'

type RecentDraftsProps = {
  onOpen: (id: string) => void
  onStart: () => void
}

const linkButtonClass =
  'inline-flex min-h-11 w-fit items-center text-ui font-semibold text-brand-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring lg:min-h-0 lg:text-ui-sm'

export function RecentDrafts({ onOpen, onStart }: RecentDraftsProps) {
  const recent = useQuery(recentDraftsQuery())

  return (
    <section aria-labelledby="recent-drafts-title" className="flex flex-col gap-2 border-t border-brand-divider pt-3">
      <h3 id="recent-drafts-title" className="text-ui font-semibold text-black">
        Недавние черновики
      </h3>
      {recent.isError ? (
        <>
          <p className="text-ui-md text-brand-muted">Не удалось загрузить список черновиков.</p>
          <button type="button" onClick={() => recent.refetch()} className={linkButtonClass}>
            {recent.isRefetching ? 'Загружаем…' : 'Повторить'}
          </button>
        </>
      ) : !recent.data ? (
        <div aria-busy="true" aria-label="Загрузка черновиков" className="flex flex-col gap-2">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} index={index} height={40} radius={2} />
          ))}
        </div>
      ) : recent.data.items.length === 0 ? (
        <>
          <p className="text-ui-md text-brand-muted">Черновиков пока нет — сгенерируйте первый, и он появится здесь.</p>
          <button type="button" onClick={onStart} className={linkButtonClass}>
            Описать задачу
          </button>
        </>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {recent.data.items.map((draft) => (
            <li key={draft.id}>
              <button
                type="button"
                onClick={() => onOpen(draft.id)}
                className="flex min-h-11 w-full flex-col gap-0.5 rounded-[8px] border border-brand-row-border bg-brand-row-bg px-3 py-1.5 text-left transition-colors hover:bg-brand-row-selected-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="line-clamp-2 text-ui-sm font-medium text-black">{draft.title ?? 'Без заголовка'}</span>
                <span className="text-ui-sm text-brand-muted">
                  {[
                    draftTypeOptions.find((option) => option.value === draft.type)?.label,
                    `версия ${draft.version}`,
                    formatDate(draft.updatedAt.slice(0, 10)),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
