import { ArrowUp, LoaderCircle, Plus } from 'lucide-react'
import { useId, type FormEvent, type ReactNode, type RefObject } from 'react'
import { DictationButton } from '@/shared/speech/dictation-button'
import { instructionLimits } from './schema'

type RevisionComposerProps = {
  toolbar?: ReactNode
  instruction: string
  onInstructionChange: (value: string) => void
  notice: string | null
  isPending: boolean
  isUnavailable?: boolean
  onSubmit: () => void
  onStartOver: () => void
  inputRef: RefObject<HTMLTextAreaElement | null>
}

export function RevisionComposer({ toolbar, instruction, onInstructionChange, notice, isPending, isUnavailable = false, onSubmit, onStartOver, inputRef }: RevisionComposerProps) {
  const noticeId = useId()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!isPending && !isUnavailable) onSubmit()
  }

  return (
    <div className="mt-3 flex flex-col lg:mt-5">
      <div className="flex flex-wrap items-center justify-end gap-x-5">
        {toolbar}
        <button
          type="button"
          disabled={isPending}
          onClick={onStartOver}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[4px] px-1 text-ui font-semibold text-brand-accent transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-ring lg:h-[30px]"
        >
          <Plus aria-hidden className="size-3.5" strokeWidth={2.25} />
          Новый черновик
        </button>
      </div>

      <form
        onSubmit={submit}
        aria-busy={isPending}
        className="group mt-2 flex flex-col gap-3 rounded-[10px] border border-brand-control bg-brand-row-bg p-3 hover:border-brand-primary hover:bg-white focus-within:border-brand-primary focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-row-border motion-safe:transition-[border-color,background-color,box-shadow] motion-safe:duration-150 lg:min-h-[58px] lg:flex-row lg:items-center lg:gap-4 lg:py-[10px] lg:pr-[13px] lg:pl-[15px]"
      >
        <label htmlFor="draft-instruction" className="sr-only">
          Что изменить в черновике
        </label>
        <textarea
          id="draft-instruction"
          ref={inputRef}
          rows={2}
          disabled={isPending}
          value={instruction}
          maxLength={instructionLimits.max}
          onChange={(event) => onInstructionChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            event.currentTarget.form?.requestSubmit()
          }}
          placeholder="Что изменить в черновике? Например: добавь пункт о контроле"
          enterKeyHint="send"
          autoComplete="off"
          aria-describedby={notice ? noticeId : undefined}
          aria-invalid={notice ? true : undefined}
          className="field-sizing-content max-h-40 min-h-[4.5rem] w-full resize-none bg-transparent py-2 text-base text-brand-ink outline-none placeholder:text-brand-muted lg:min-h-0 lg:py-0 lg:text-ui-md"
        />
        <DictationButton value={instruction} onChange={onInstructionChange} label="Что изменить в черновике" isDisabled={isPending} className="self-end lg:self-center" />
        <button
          type="submit"
          aria-disabled={isPending || isUnavailable}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-[9px] rounded-[6px] bg-brand-primary pr-[13px] pl-[17px] text-ui font-semibold whitespace-nowrap text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:cursor-progress aria-disabled:opacity-80 lg:h-9"
        >
          {isPending ? 'Дорабатываем' : 'Доработать'}
          {isPending ? (
            <LoaderCircle aria-hidden className="size-[17px] shrink-0 text-brand-row-border motion-safe:animate-spin" strokeWidth={2} />
          ) : (
            <ArrowUp aria-hidden className="size-[17px] shrink-0 text-brand-row-border" strokeWidth={2} />
          )}
        </button>
      </form>
      {notice && (
        <p id={noticeId} role="alert" className="pt-[5px] text-ui text-brand-high-text">
          {notice}
        </p>
      )}
    </div>
  )
}
