import { ArrowUp, LoaderCircle, Paperclip, Plus, Sparkle } from 'lucide-react'
import { useId, useRef, type FormEvent, type RefObject } from 'react'
import { cn } from '@/lib/utils'
import { DraftTypeMenu } from './draft-type-menu'
import { instructionLimits, promptLimits, type DraftType } from './schema'
import { toolButtonClass } from './tool-button'

type DraftComposerProps = {
  onExample: (file: File) => void
  onImprove: () => void
  exampleName?: string
  onRemoveExample: () => void
  type: DraftType | null
  onTypeChange: (type: DraftType) => void
  prompt: string
  onPromptChange: (prompt: string) => void
  notice: string | null
  mode: 'create' | 'revise'
  isPending: boolean
  isUnavailable?: boolean
  onSubmit: () => void
  onStartOver: () => void
  promptRef: RefObject<HTMLTextAreaElement | null>
  typeTriggerRef: RefObject<HTMLButtonElement | null>
}

export function DraftComposer({
  onExample, onImprove, exampleName, onRemoveExample,
  type,
  onTypeChange,
  prompt,
  onPromptChange,
  notice,
  mode,
  isPending,
  isUnavailable = false,
  onSubmit,
  onStartOver,
  promptRef,
  typeTriggerRef,
}: DraftComposerProps) {
  const noticeId = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const isRevise = mode === 'revise'
  const submitLabel = {
    create: isPending ? 'Генерируем' : 'Сгенерировать',
    revise: isPending ? 'Дорабатываем' : 'Доработать',
  }[mode]

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!isPending && !isUnavailable) onSubmit()
  }

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap gap-3 lg:flex-nowrap lg:gap-5">
        <DraftTypeMenu isDisabled={isPending} value={type} onChange={onTypeChange} triggerRef={typeTriggerRef} />
        <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md" className="hidden" onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) onExample(file)
          event.target.value = ''
        }} />
        <button type="button" disabled={isPending || isRevise} onClick={() => fileRef.current?.click()} className={cn(toolButtonClass, 'disabled:opacity-50')}>
          Пример документа
          <Paperclip aria-hidden className="size-3.5 shrink-0 text-brand-primary" strokeWidth={2.25} />
        </button>
        {exampleName && <button type="button" disabled={isPending} onClick={onRemoveExample} className="min-h-11 max-w-full truncate text-ui text-brand-primary" title="Удалить пример">{exampleName} ×</button>}
      </div>

      <form
        onSubmit={submit}
        aria-busy={isPending}
        className="mt-5 flex flex-col gap-3 rounded-[10px] border border-brand-control bg-brand-row-bg p-3 focus-within:ring-2 focus-within:ring-brand-row-border lg:min-h-[58px] lg:flex-row lg:items-center lg:gap-4 lg:py-[10px] lg:pr-[13px] lg:pl-[15px]"
      >
        <label htmlFor="draft-prompt" className="sr-only">
          {isRevise ? 'Что изменить в черновике' : 'Что должно быть в документе'}
        </label>
        <textarea
          id="draft-prompt"
          ref={promptRef}
          rows={1}
          disabled={isPending}
          value={prompt}
          maxLength={isRevise ? instructionLimits.max : promptLimits.max}
          onChange={(event) => onPromptChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            event.currentTarget.form?.requestSubmit()
          }}
          placeholder={isRevise ? 'Что изменить в черновике? Например: добавь пункт о контроле' : 'Подготовь проект постановления о выделении субсидии...'}
          enterKeyHint="send"
          autoComplete="off"
          aria-describedby={notice ? noticeId : undefined}
          aria-invalid={notice ? true : undefined}
          className="field-sizing-content max-h-40 min-h-11 w-full resize-none bg-transparent py-3 text-base text-black outline-none placeholder:text-brand-muted lg:min-h-0 lg:py-0 lg:text-ui-md"
        />
        <button
          type="submit"
          disabled={isUnavailable}
          aria-disabled={isPending || isUnavailable}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-[9px] rounded-[6px] bg-brand-primary pr-[13px] pl-[17px] text-ui font-semibold whitespace-nowrap text-white transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:cursor-progress aria-disabled:opacity-80 lg:h-9"
        >
          {submitLabel}
          {isPending ? (
            <LoaderCircle aria-hidden className="size-[17px] shrink-0 text-brand-row-border motion-safe:animate-spin" strokeWidth={2} />
          ) : (
            <ArrowUp aria-hidden className="size-[17px] shrink-0 text-brand-row-border" strokeWidth={2} />
          )}
        </button>
      </form>

      <div className="flex min-h-[30px] flex-wrap items-start gap-x-3 lg:flex-nowrap">
        <button
          type="button"
          disabled={isPending || isRevise || !type || prompt.trim().length < promptLimits.min}
          onClick={onImprove}
          title={isRevise ? 'Улучшение доступно для запроса нового черновика' : 'Уточнить формулировку запроса с помощью ИИ'}
          className="ml-[9px] inline-flex h-11 shrink-0 items-center gap-2 rounded-b-[10px] bg-brand-hint-bg pr-2.5 pl-2 text-ui-md text-brand-primary disabled:cursor-not-allowed disabled:text-brand-muted lg:h-[30px]"
        >
          <Sparkle aria-hidden className="size-5 shrink-0 text-brand-spark" strokeWidth={1.5} />
          Улучшить запрос
        </button>

        {notice && (
          <p id={noticeId} role="alert" className="order-last w-full pt-[5px] text-ui text-brand-high-text lg:order-none lg:w-auto lg:min-w-0 lg:flex-1">
            {notice}
          </p>
        )}
        {isRevise && (
          <button
            type="button"
            disabled={isPending}
            onClick={onStartOver}
            className="ml-auto inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[4px] px-1 text-ui font-semibold text-brand-accent transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-ring lg:h-[30px]"
          >
            <Plus aria-hidden className="size-3.5" strokeWidth={2.25} />
            Новый черновик
          </button>
        )}
      </div>
    </div>
  )
}
