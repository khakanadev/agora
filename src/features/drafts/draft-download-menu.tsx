import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { ChevronDown, Download } from 'lucide-react'
import { downloadDraft, type DraftFormat } from './draft-download'
import type { Draft } from './schema'

const formats: { id: DraftFormat; label: string }[] = [
  { id: 'pdf', label: 'PDF' },
  { id: 'docx', label: 'Word (DOCX)' },
]

export function DraftDownloadMenu({ draft }: { draft: Draft }) {
  return (
    <DropdownMenu
      presentation="popover"
      hasChevron={false}
      menuWidth={160}
      items={formats.map((format) => ({
        id: format.id,
        label: format.label,
        onClick: () => downloadDraft(draft, format.id),
      }))}
      renderTrigger={(props) => (
        <button
          type="button"
          {...props}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-[4px] px-1 text-ui font-semibold text-brand-accent transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-ring lg:ml-auto lg:min-h-0"
        >
          <Download aria-hidden className="size-3.5" strokeWidth={2.25} />
          Скачать
          <ChevronDown aria-hidden className="size-3.5" strokeWidth={2.25} />
        </button>
      )}
    />
  )
}
