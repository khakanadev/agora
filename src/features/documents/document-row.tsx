import { cn } from '@/lib/utils'
import { formatDate } from '@/shared/lib/format'
import { ImportanceBadge, TypeBadge } from './badges'
import type { DocumentPreview } from './schema'

type DocumentRowProps = {
  document: DocumentPreview
  isSelected: boolean
  onSelect: (id: string) => void
  onOpen: (id: string) => void
}

export function DocumentRow({ document, isSelected, onSelect, onOpen }: DocumentRowProps) {
  return (
    <button
      type="button"
      aria-current={isSelected || undefined}
      onClick={() => onSelect(document.id)}
      onDoubleClick={() => onOpen(document.id)}
      title="Двойной клик — открыть документ"
      className={cn(
        'flex w-full flex-col gap-2 rounded-[10px] border border-brand-row-border bg-brand-row-bg px-4 py-2.5 text-left transition-colors',
        'hover:bg-brand-row-selected-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        'lg:min-h-[62px] lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:pr-3',
        isSelected && 'bg-brand-row-selected-bg',
      )}
    >
      <span className="line-clamp-3 text-ui font-medium text-brand-ink lg:line-clamp-2 lg:max-w-[716px]">{document.title}</span>
      <span className="flex shrink-0 items-center gap-1.5">
        {document.publishedAt && (
          <time dateTime={document.publishedAt} className="mr-0.5 text-ui text-brand-muted">
            {formatDate(document.publishedAt)}
          </time>
        )}
        {document.importance && <ImportanceBadge importance={document.importance} />}
        {document.type && <TypeBadge type={document.type} />}
      </span>
    </button>
  )
}
