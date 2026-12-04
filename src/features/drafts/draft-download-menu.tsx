import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { useToast } from '@astryxdesign/core/Toast'
import { useMutation } from '@tanstack/react-query'
import { ChevronDown, Download, LoaderCircle } from 'lucide-react'
import { downloadDraft, type DraftFormat } from './draft-download'
import type { Draft, DraftProfile } from './schema'

const formats: { id: DraftFormat; label: string }[] = [
  { id: 'pdf', label: 'PDF' },
  { id: 'docx', label: 'Word (DOCX)' },
]

export function DraftDownloadMenu({ draft, profile }: { draft: Draft; profile: DraftProfile | undefined }) {
  const showToast = useToast()
  const download = useMutation({
    mutationFn: (format: DraftFormat) => downloadDraft(draft, profile, format),
    onError: (error) => showToast({ uniqueID: `draft-download-${draft.id}`, body: error instanceof Error ? error.message : 'Не удалось скачать файл' }),
  })

  return (
    <DropdownMenu
      presentation="popover"
      hasChevron={false}
      menuWidth={160}
      items={formats.map((format) => ({
        id: format.id,
        label: format.label,
        onClick: () => download.mutate(format.id),
      }))}
      renderTrigger={(props) => (
        <button
          type="button"
          {...props}
          disabled={download.isPending}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-[4px] px-1 text-ui font-semibold text-brand-accent transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-progress lg:ml-auto lg:min-h-0"
        >
          {download.isPending ? (
            <LoaderCircle aria-hidden className="size-3.5 motion-safe:animate-spin" strokeWidth={2.25} />
          ) : (
            <Download aria-hidden className="size-3.5" strokeWidth={2.25} />
          )}
          {download.isPending ? 'Готовим файл…' : 'Скачать'}
          <ChevronDown aria-hidden className="size-3.5" strokeWidth={2.25} />
        </button>
      )}
    />
  )
}
