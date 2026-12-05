import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { formatDate } from '@/shared/lib/format'
import { PanelMessage } from './panel-message'
import { draftProfilesQuery, recentDraftsQuery } from './queries'
import type { Draft, DraftProfile } from './schema'

type DraftGalleryProps = {
  onOpen: (id: string) => void
  onStart: () => void
}

const gridClass = 'grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3'

export function DraftGallery({ onOpen, onStart }: DraftGalleryProps) {
  const recent = useQuery(recentDraftsQuery())
  const profiles = useQuery(draftProfilesQuery())
  const count = recent.data?.items.length ?? 0

  return (
    <>
      {recent.isError ? (
        <Placeholder>
          <PanelMessage
            title="Не удалось загрузить черновики"
            description="Проверьте подключение и попробуйте ещё раз."
            action={{ label: recent.isRefetching ? 'Загружаем…' : 'Повторить', onClick: () => void recent.refetch() }}
          />
        </Placeholder>
      ) : !recent.data ? (
        <ul aria-busy="true" aria-label="Загрузка черновиков" className={gridClass}>
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index}>
              <span className="block aspect-[210/297]">
                <Skeleton index={index} height="100%" radius={3} />
              </span>
            </li>
          ))}
        </ul>
      ) : count === 0 ? (
        <Placeholder>
          <PanelMessage
            title="Черновиков пока нет"
            description="Заполните форму и нажмите «Сгенерировать» — проект появится здесь."
            action={{ label: 'Описать задачу', onClick: onStart }}
          />
        </Placeholder>
      ) : (
        <ul className={gridClass}>
          {recent.data.items.map((draft) => (
            <li key={draft.id}>
              <DraftCard draft={draft} profile={profiles.data?.find((profile) => profile.type === draft.type)} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function Placeholder({ children }: { children: ReactNode }) {
  return <div className="rounded-[10px] border border-brand-panel-border bg-white px-3.5 py-3">{children}</div>
}

const lineWidths = ['w-full', 'w-11/12', 'w-full', 'w-4/5', 'w-full', 'w-3/5', 'w-full', 'w-11/12', 'w-full', 'w-full', 'w-2/3', 'w-full', 'w-4/5', 'w-full']

function DraftCard({ draft, profile, onOpen }: { draft: Draft; profile: DraftProfile | undefined; onOpen: (id: string) => void }) {
  const title = draft.title ?? 'Без заголовка'

  return (
    <button
      type="button"
      onClick={() => onOpen(draft.id)}
      className="group flex w-full flex-col gap-2 rounded-[10px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <span
        aria-hidden
        className="flex aspect-[210/297] w-full flex-col items-center gap-2 overflow-hidden rounded-[10px] border border-brand-panel-border bg-white px-3.5 pt-4 transition-colors group-hover:border-brand-row-border group-hover:bg-brand-row-bg"
      >
        <span className="shrink-0 text-ui-sm font-semibold tracking-[0.2em] text-brand-muted uppercase">{profile?.printedKind ?? 'Проект'}</span>
        <span className="line-clamp-4 shrink-0 text-center text-ui-sm font-semibold text-brand-ink">{title}</span>
        <span className="mt-2 flex min-h-0 w-full flex-col gap-1.5 overflow-hidden">
          {lineWidths.map((width, index) => (
            <span key={index} className={cn('h-1 rounded-full bg-brand-track', width)} />
          ))}
        </span>
      </span>
      <span className="line-clamp-2 text-ui font-medium text-brand-ink group-hover:text-brand-accent">{title}</span>
      <span className="-mt-1.5 text-ui text-brand-muted">
        {formatDate(draft.updatedAt.slice(0, 10))} · версия {draft.version}
      </span>
    </button>
  )
}
