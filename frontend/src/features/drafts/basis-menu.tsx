import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { Icon } from '@astryxdesign/core/Icon'
import { useQuery } from '@tanstack/react-query'
import { Check, LoaderCircle, Paperclip, Upload } from 'lucide-react'
import { useRef } from 'react'
import type { DocumentPreview } from '@/features/documents/schema'
import { cn } from '@/lib/utils'
import { formatDate } from '@/shared/lib/format'
import { basisLimit, basisTitle } from './basis'
import { basisLibraryQuery } from './queries'
import { fieldButtonClass } from './tool-button'

const basisAccept = '.pdf,.docx,.txt,.md'

function shorten(text: string) {
  return text.length > 70 ? `${text.slice(0, 69).trimEnd()}…` : text
}

function basisDetails(document: DocumentPreview) {
  return [document.number && `№ ${document.number}`, document.publishedAt && formatDate(document.publishedAt)].filter(Boolean).join(' · ')
}

type BasisMenuProps = {
  selected: DocumentPreview[]
  onToggle: (document: DocumentPreview) => void
  onUpload: (file: File) => void
  isUploading: boolean
  isDisabled?: boolean
}

export function BasisMenu({ selected, onToggle, onUpload, isUploading, isDisabled }: BasisMenuProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const library = useQuery(basisLibraryQuery())
  const selectedIds = new Set(selected.map((document) => document.id))
  const documents = library.data ?? []

  const libraryItems = documents.map((document) => ({
    id: document.id,
    label: shorten(basisTitle(document)),
    description: basisDetails(document) || undefined,
    hasCloseOnSelect: false,
    isDisabled: !selectedIds.has(document.id) && selected.length >= basisLimit,
    onClick: () => onToggle(document),
    endContent: selectedIds.has(document.id) ? <Icon icon={Check} size="sm" color="accent" /> : undefined,
  }))

  const label = isUploading ? 'Загружаем…' : selected.length > 0 ? `Основания · ${selected.length}` : 'Правовое основание'

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept={basisAccept}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) onUpload(file)
          event.target.value = ''
        }}
      />
      <DropdownMenu
        presentation="popover"
        hasChevron={false}
        menuWidth={360}
        menuMaxHeight={420}
        items={[
          {
            id: 'upload',
            label: 'Загрузить документ',
            description: 'PDF, DOCX, TXT или MD — попадёт в библиотеку',
            icon: Upload,
            isDisabled: selected.length >= basisLimit,
            onClick: () => fileRef.current?.click(),
          },
          libraryItems.length > 0
            ? { type: 'section' as const, id: 'library', title: 'Библиотека', items: libraryItems }
            : {
                id: 'empty',
                label: library.isError ? 'Не удалось загрузить библиотеку' : library.isPending ? 'Загружаем библиотеку…' : 'В библиотеке пока нет документов',
                isDisabled: true,
              },
        ]}
        renderTrigger={(props) => (
          <button
            type="button"
            {...props}
            disabled={isDisabled || isUploading}
            title="Документ, на котором основан акт: на него сошлются преамбула и текст"
            className={cn(fieldButtonClass, 'gap-1 px-3')}
          >
            <span className="truncate">{label}</span>
            {isUploading ? (
              <LoaderCircle aria-hidden className="size-3.5 shrink-0 text-brand-primary motion-safe:animate-spin" strokeWidth={2.25} />
            ) : (
              <Paperclip aria-hidden className="size-3.5 shrink-0 text-brand-primary" strokeWidth={2.25} />
            )}
          </button>
        )}
      />
    </>
  )
}
