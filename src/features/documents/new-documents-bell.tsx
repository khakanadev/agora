import { useMemo, useState } from 'react'
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { useQuery } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { cn } from '@/lib/utils'
import { formatDate } from '@/shared/lib/format'
import { importanceLabel } from './dictionaries'
import { rankImportance } from './importance'
import { allDocumentsQuery } from './queries'
import { useSeenDocuments } from './seen-documents'

const latestCount = 8
const titleLimit = 64

function shorten(text: string) {
  return text.length > titleLimit ? `${text.slice(0, titleLimit).trimEnd()}…` : text
}

function formatBadge(count: number) {
  return count > 99 ? '99+' : String(count)
}

export function NewDocumentsBell() {
  const navigate = useNavigate()
  const { data } = useQuery(allDocumentsQuery())
  const [seen, markSeen] = useSeenDocuments()
  const [freshOnOpen, setFreshOnOpen] = useState<ReadonlySet<string>>(new Set())

  const documents = useMemo(() => data ?? [], [data])
  const ranking = useMemo(() => rankImportance(documents), [documents])
  const unseen = documents.filter((document) => !seen.has(document.id))
  const latest = useMemo(
    () => [...documents].sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')).slice(0, latestCount),
    [documents],
  )

  const label = unseen.length > 0 ? `Новые документы: ${unseen.length} непросмотренных` : 'Новые документы'

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) return
    setFreshOnOpen(new Set(unseen.map((document) => document.id)))
    markSeen(documents.map((document) => document.id))
  }

  return (
    <DropdownMenu
      presentation="popover"
      placement="below"
      alignment="end"
      hasChevron={false}
      menuWidth={360}
      menuMaxHeight={420}
      onOpenChange={handleOpenChange}
      header={<p className="px-3 pt-2 text-ui font-semibold text-black">Свежие документы</p>}
      footer={
        <Link
          to="/"
          className="block rounded-md px-3 py-2 text-ui font-medium text-brand-accent hover:bg-brand-row-selected-bg focus-visible:outline-2 focus-visible:outline-ring"
        >
          Все новые документы
        </Link>
      }
      items={
        latest.length > 0
          ? latest.map((document) => {
              const importance = ranking(document)
              const meta = [
                document.number && `№ ${document.number}`,
                document.publishedAt && formatDate(document.publishedAt),
                importance && importanceLabel[importance],
              ]
              return {
                id: document.id,
                label: shorten(document.title),
                description: meta.filter(Boolean).join(' · '),
                endContent: freshOnOpen.has(document.id) ? (
                  <span aria-label="Новый" className="block size-2 rounded-full bg-brand-accent" />
                ) : undefined,
                onClick: () => navigate(`/documents/${document.id}`),
              }
            })
          : [{ id: 'empty', label: 'Пока нет новых документов', isDisabled: true }]
      }
      renderTrigger={(props) => (
        <button
          type="button"
          {...props}
          aria-label={label}
          className="relative inline-grid size-11 place-items-center rounded-[8px] border border-brand-row-border bg-brand-row-bg text-brand-nav-idle transition-colors hover:bg-brand-row-selected-bg hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:size-[34px]"
        >
          <Bell aria-hidden className="size-4" strokeWidth={2} />
          {unseen.length > 0 && (
            <span
              aria-hidden
              className={cn(
                'absolute -top-1.5 -right-1.5 h-4 min-w-4 rounded-full bg-brand-alert px-1 text-ui-sm leading-4 font-semibold text-white tabular-nums',
                'ring-2 ring-white',
              )}
            >
              {formatBadge(unseen.length)}
            </span>
          )}
        </button>
      )}
    />
  )
}
