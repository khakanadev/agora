import { useId, useRef, useState, type DragEvent } from 'react'
import { CircleAlert, CircleCheck, Loader, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatBytes } from '@/shared/lib/format-bytes'
import { PdfFileIcon } from './pdf-file-icon'
import type { CheckState } from './use-document-check'

type FileDropzoneProps = {
  state: CheckState
  onSelect: (file: File) => void
  onReset: () => void
}

function hasFiles(event: DragEvent) {
  return event.dataTransfer.types.includes('Files')
}

export function FileDropzone({ state, onSelect, onReset }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const hintId = useId()
  const [isDragging, setIsDragging] = useState(false)
  const depth = useRef(0)

  const pick = () => inputRef.current?.click()

  const onDragEnter = (event: DragEvent) => {
    if (!hasFiles(event)) return
    event.preventDefault()
    depth.current += 1
    setIsDragging(true)
  }

  const onDragLeave = () => {
    depth.current = Math.max(0, depth.current - 1)
    if (depth.current === 0) setIsDragging(false)
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    depth.current = 0
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) onSelect(file)
  }

  return (
    <section
      aria-label="Загрузка документа"
      onDragEnter={onDragEnter}
      onDragOver={(event) => hasFiles(event) && event.preventDefault()}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        'relative grid min-h-[248px] place-items-center rounded-[8px] px-4 py-8 motion-safe:transition-colors motion-safe:duration-150',
        isDragging ? 'bg-brand-overlay' : 'bg-white',
      )}
    >
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
        <rect
          x=".5"
          y=".5"
          rx="7.5"
          fill="none"
          strokeDasharray="7 3"
          className="size-[calc(100%-1px)] stroke-brand-primary"
        />
      </svg>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) onSelect(file)
        }}
      />

      {state.status === 'idle' || isDragging ? (
        <div className="mt-0.75 flex flex-col items-center text-center">
          <CloudUploadIcon />
          <p className="mt-4.25 text-sm font-medium text-brand-ink">Выберите файл или перетащите его.</p>
          <p id={hintId} className="mt-0.75 text-ui text-brand-nav-idle">
            PDF файл документа
          </p>
          <button
            type="button"
            onClick={pick}
            aria-describedby={hintId}
            className={cn(
              'mt-3.75 h-11 rounded-[8px] border border-brand-accent px-3.25 text-sm text-brand-accent transition-colors lg:h-8',
              'hover:border-brand-primary-hover hover:text-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              isDragging ? 'bg-white' : 'bg-transparent',
            )}
          >
            Выбрать файл
          </button>
        </div>
      ) : (
        <FileCard state={state} onReset={onReset} onPick={pick} />
      )}
    </section>
  )
}

function FileCard({ state, onReset, onPick }: { state: Exclude<CheckState, { status: 'idle' }>; onReset: () => void; onPick: () => void }) {
  const isError = state.status === 'error'
  const size = formatBytes(state.file.size)

  return (
    <div
      className={cn(
        'flex w-full max-w-[400px] flex-col gap-4 rounded-[10px] border px-3.5 py-3.75',
        isError ? 'border-brand-alert' : 'border-transparent',
      )}
    >
      <div className="flex items-start gap-4">
        <PdfFileIcon />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-brand-ink">{state.file.name}</p>
          <p className="mt-0.5 flex items-start gap-x-1.5 text-ui text-brand-nav-idle" aria-live="polite">
            {state.status === 'running' && state.progress.phase === 'upload' ? (
              <span className="shrink-0">
                {formatBytes(state.progress.loaded)} из {size}
              </span>
            ) : (
              <span className="shrink-0">{size}</span>
            )}
            <span aria-hidden className="shrink-0">
              ·
            </span>
            <StatusLabel state={state} />
          </p>
          {isError && (
            <button
              type="button"
              onClick={onPick}
              className="-mt-1.5 -mb-3 rounded-sm py-3 text-sm font-medium text-brand-alert underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:mt-1.5 lg:mb-0 lg:py-0"
            >
              Загрузите заново
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onReset}
          aria-label={state.status === 'running' ? 'Отменить проверку' : 'Убрать файл'}
          className={cn(
            '-mt-2.5 -mr-2.5 grid size-11 shrink-0 place-items-center rounded-md transition-colors hover:bg-brand-row-selected-bg focus-visible:outline-2 focus-visible:outline-ring lg:-mt-1 lg:-mr-1 lg:size-8',
            isError ? 'text-brand-alert' : 'text-brand-nav-idle',
          )}
        >
          {state.status === 'running' ? <X aria-hidden className="size-4" /> : <Trash2 aria-hidden className="size-4.5" />}
        </button>
      </div>

      {state.status === 'running' && (
        <div
          role="progressbar"
          aria-label="Ход проверки"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent(state)}
          className="h-1.5 overflow-hidden rounded-full bg-brand-track"
        >
          <div
            className="h-full rounded-full bg-brand-primary motion-safe:transition-[width] motion-safe:duration-300"
            style={{ width: `${Math.max(progressPercent(state), 4)}%` }}
          />
        </div>
      )}
    </div>
  )
}

function progressPercent(state: Extract<CheckState, { status: 'running' }>) {
  const { progress } = state
  if (progress.phase === 'upload') return Math.round((progress.loaded / Math.max(progress.total, 1)) * 10)
  if (progress.phase === 'waiting') return 10
  return Math.round(10 + progress.percent * 0.9)
}

function StatusLabel({ state }: { state: Exclude<CheckState, { status: 'idle' }> }) {
  if (state.status === 'running') {
    const { progress } = state
    const text = progress.phase === 'upload' ? 'Загрузка...' : (progress.phase === 'stage' && progress.message) || 'Проверка...'
    return (
      <span className="inline-flex min-w-0 items-center gap-1.5 text-brand-ink">
        <Loader aria-hidden className="size-3.5 shrink-0 text-brand-primary motion-safe:animate-spin" />
        <span className="truncate">{text}</span>
      </span>
    )
  }
  if (state.status === 'ready') {
    return (
      <span className="inline-flex items-center gap-1.5 text-brand-ink">
        <CircleCheck aria-hidden className="size-3.5 fill-brand-primary text-white" />
        Готов к проверке
      </span>
    )
  }
  if (state.status === 'done') {
    return (
      <span className="inline-flex items-center gap-1.5 text-brand-ink">
        <CircleCheck aria-hidden className="size-3.5 fill-brand-success text-white" />
        Готово
      </span>
    )
  }
  return (
    <span className="inline-flex min-w-0 items-start gap-1.5 text-brand-ink">
      <CircleAlert aria-hidden className="mt-0.75 size-3.5 shrink-0 fill-brand-alert text-white" />
      <span>{state.message}</span>
    </span>
  )
}

function CloudUploadIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 36 32"
      fill="none"
      strokeWidth="2.4"
      className="h-8 w-9 stroke-brand-muted"
    >
      <path d="M9.37 26.41A7.22 7.22 0 0 1 7.69 12.16a10.32 10.32 0 0 1 20.62 0 7.22 7.22 0 0 1-1.68 14.25" />
      <path d="M12.65 24.26 18 18.91l5.35 5.35M18 18.91v12.01" />
    </svg>
  )
}
