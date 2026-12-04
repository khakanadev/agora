import { LoaderCircle, PanelLeftClose, PanelLeftOpen, Paperclip, Sparkles, X } from 'lucide-react'
import { useId, useRef, type ComponentProps, type FormEvent, type ReactNode, type RefObject } from 'react'
import { cn } from '@/lib/utils'
import { DictationButton } from '@/shared/speech/dictation-button'
import { DraftTemplateMenu } from './draft-template-menu'
import { DraftTypeMenu } from './draft-type-menu'
import type { DraftFields, DraftType } from './schema'
import { fieldButtonClass } from './tool-button'

export type DraftFieldKey = keyof DraftFields

type DraftFormProps = {
  toolbar?: ReactNode
  isPanelOpen: boolean
  onPanelOpenChange: (isOpen: boolean) => void
  type: DraftType | null
  onTypeChange: (type: DraftType) => void
  fields: DraftFields
  onFieldsChange: (fields: Partial<DraftFields>) => void
  subtype: string | null
  onSubtypeChange: (subtype: string | null) => void
  exampleName?: string
  onExample: (file: File) => void
  onRemoveExample: () => void
  isPending: boolean
  progress: string
  notice: string | null
  invalid: DraftFieldKey[]
  onSubmit: () => void
  fieldRefs: RefObject<Partial<Record<DraftFieldKey, HTMLTextAreaElement | HTMLInputElement | null>>>
  typeTriggerRef: RefObject<HTMLButtonElement | null>
}

const parts = [
  { key: 'preamble', label: 'Преамбула и правовое основание', rows: 'lg:h-[158px]', placeholder: 'В соответствии с … , в целях …' },
  { key: 'body', label: 'Суть документа (пункты)', rows: 'lg:h-[199px]', placeholder: 'Подготовь проект постановления о выделении субсидии...' },
  { key: 'conclusion', label: 'Заключение', rows: 'lg:h-[120px]', placeholder: 'Контроль за исполнением, вступление в силу, опубликование' },
] as const

const requisites = [
  { key: 'executorName', placeholder: 'ФИО исполнителя' },
  { key: 'signerName', placeholder: 'ФИО подписанта' },
  { key: 'executorPhone', placeholder: 'Телефон исполнителя', inputMode: 'tel', type: 'tel' },
  { key: 'executorDepartment', placeholder: 'Подразделение представителя' },
  { key: 'signerPosition', placeholder: 'Должность подписанта' },
] as const

export function DraftForm(props: DraftFormProps) {
  const { toolbar, isPanelOpen, onPanelOpenChange, type, onTypeChange, fields, onFieldsChange, subtype, onSubtypeChange, exampleName, onExample, onRemoveExample, isPending, progress, notice, invalid, onSubmit, fieldRefs, typeTriggerRef } = props
  const noticeId = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const panelId = useId()
  const register = (key: DraftFieldKey) => (element: HTMLTextAreaElement | HTMLInputElement | null) => {
    fieldRefs.current[key] = element
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!isPending) onSubmit()
  }

  return (
    <form onSubmit={submit} aria-busy={isPending} noValidate className="mt-3 flex flex-col gap-2 lg:mt-5">
      <div className="flex min-h-6 flex-wrap items-center gap-x-5">
        <button
          type="button"
          onClick={() => onPanelOpenChange(!isPanelOpen)}
          aria-expanded={isPanelOpen}
          aria-controls={panelId}
          className="inline-flex h-11 items-center gap-1.5 rounded-[4px] px-1 text-ui font-semibold text-brand-accent transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-ring lg:h-6"
        >
          {isPanelOpen ? <PanelLeftClose aria-hidden className="size-4" strokeWidth={2} /> : <PanelLeftOpen aria-hidden className="size-4" strokeWidth={2} />}
          {isPanelOpen ? 'Скрыть параметры' : 'Параметры акта'}
        </button>
        {toolbar}
      </div>

      <div
        className={cn(
          'grid grid-cols-[minmax(0,1fr)] gap-5 lg:items-start lg:motion-safe:transition-[grid-template-columns,column-gap] lg:motion-safe:duration-300 lg:motion-safe:ease-glide',
          isPanelOpen ? 'lg:grid-cols-[503px_minmax(0,1fr)]' : 'lg:grid-cols-[0px_minmax(0,1fr)] lg:gap-x-0',
        )}
      >
        <div className="order-2 flex flex-col gap-5 lg:col-start-2 lg:row-start-1">
          {parts.map((part) => (
            <label key={part.key} className="flex flex-col gap-1">
              <span className="text-ui font-medium text-brand-muted">
                {part.label}
                <span className="text-brand-alert">*</span>
              </span>
              <span className="group relative block">
                <textarea
                  ref={register(part.key)}
                  disabled={isPending}
                  value={fields[part.key]}
                  onChange={(event) => onFieldsChange({ [part.key]: event.target.value })}
                  placeholder={part.placeholder}
                  aria-required
                  aria-invalid={invalid.includes(part.key) || undefined}
                  aria-describedby={notice ? noticeId : undefined}
                  className={cn(
                    'min-h-28 w-full resize-none rounded-[10px] border bg-brand-row-bg py-3 pr-14 pl-[15px] lg:pr-12 text-base text-brand-ink outline-none placeholder:text-brand-muted lg:min-h-0 lg:text-ui-md',
                    'motion-safe:transition-[border-color,background-color,box-shadow] motion-safe:duration-150 hover:bg-white focus:bg-white focus:ring-2 focus:ring-brand-row-border',
                    invalid.includes(part.key) ? 'border-brand-alert' : 'border-brand-control hover:border-brand-primary focus:border-brand-primary',
                    part.rows,
                  )}
                />
                <DictationButton
                  value={fields[part.key]}
                  onChange={(value) => onFieldsChange({ [part.key]: value })}
                  label={part.label}
                  isDisabled={isPending}
                  className="absolute right-2 bottom-2"
                />
              </span>
            </label>
          ))}

          <div className="flex flex-col gap-2">
            <button
              type="submit"
              aria-disabled={isPending}
              className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-brand-primary text-ui font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:cursor-progress aria-disabled:opacity-80"
            >
              {isPending ? (
                <LoaderCircle aria-hidden className="size-4 shrink-0 motion-safe:animate-spin" strokeWidth={2.25} />
              ) : (
                <Sparkles aria-hidden className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:rotate-12" strokeWidth={2} />
              )}
              {isPending ? progress || 'Генерируем проект…' : 'Сгенерировать проект'}
            </button>
            {notice && (
              <p id={noticeId} role="alert" className="text-ui text-brand-high-text">
                {notice}
              </p>
            )}
            {exampleName && (
              <p className="flex items-center gap-1.5 text-ui text-brand-nav-idle">
                Пример: <span className="min-w-0 truncate text-brand-ink">{exampleName}</span>
                <button type="button" disabled={isPending} onClick={onRemoveExample} aria-label="Убрать пример" className="inline-flex size-11 items-center justify-center rounded-[4px] text-brand-muted hover:text-brand-ink lg:size-6">
                  <X aria-hidden className="size-3.5" />
                </button>
              </p>
            )}
          </div>
        </div>

        <div className={cn('order-1 flex min-w-0 lg:col-start-1 lg:justify-end lg:row-start-1 lg:overflow-hidden', !isPanelOpen && 'max-lg:hidden')}>
          <section
            id={panelId}
            aria-label="Параметры акта"
            inert={!isPanelOpen}
            className={cn(
              'grid w-full gap-5 rounded-[10px] border border-brand-row-border bg-white p-4 sm:grid-cols-[minmax(0,172px)_minmax(0,1fr)] lg:mt-6 lg:w-[503px] lg:shrink-0 lg:motion-safe:transition-[translate,opacity] lg:motion-safe:duration-300 lg:motion-safe:ease-glide',
              !isPanelOpen && 'lg:-translate-x-8 lg:opacity-0',
            )}
          >
          <div className="flex flex-col gap-5">
            <Field
              ref={register('title')}
              label="Название акта"
              isRequired
              isInvalid={invalid.includes('title')}
              disabled={isPending}
              value={fields.title}
              onChange={(event) => onFieldsChange({ title: event.target.value })}
            />
            <DraftTypeMenu isDisabled={isPending} value={type} onChange={onTypeChange} triggerRef={typeTriggerRef} />
            <DraftTemplateMenu type={type} value={subtype} onChange={onSubtypeChange} isDisabled={isPending} />
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) onExample(file)
                event.target.value = ''
              }}
            />
            <button type="button" disabled={isPending} onClick={() => fileRef.current?.click()} className={fieldButtonClass} title={exampleName}>
              <span className="truncate">{exampleName ?? 'Пример документа'}</span>
              <Paperclip aria-hidden className="size-4 shrink-0 text-brand-primary" strokeWidth={2.25} />
            </button>
            <Field
              ref={register('date')}
              label="Дата акта"
              title="Например, 04.12.2026"
              inputMode="numeric"
              disabled={isPending}
              value={fields.date}
              onChange={(event) => onFieldsChange({ date: event.target.value })}
            />
          </div>
          <div className="flex flex-col gap-5">
            {requisites.map((field) => (
              <Field
                key={field.key}
                ref={register(field.key)}
                label={field.placeholder}
                type={'type' in field ? field.type : 'text'}
                inputMode={'inputMode' in field ? field.inputMode : undefined}
                autoComplete="off"
                disabled={isPending}
                value={fields[field.key]}
                onChange={(event) => onFieldsChange({ [field.key]: event.target.value })}
              />
            ))}
          </div>
          </section>
        </div>
      </div>
    </form>
  )
}

type FieldProps = Omit<ComponentProps<'input'>, 'placeholder'> & { label: string; isRequired?: boolean; isInvalid?: boolean }

function Field({ label, isRequired = false, isInvalid = false, className, ...props }: FieldProps) {
  const id = useId()
  const isFilled = Boolean(props.value)

  return (
    <span className="relative block">
      <label
        htmlFor={id}
        className={cn(
          'pointer-events-none absolute left-3.5 flex items-center font-medium text-brand-muted motion-safe:transition-all motion-safe:duration-150',
          isFilled ? 'top-1 text-ui-sm' : 'inset-y-0 text-ui',
        )}
      >
        {label}
        {isRequired && <span className="text-brand-alert">*</span>}
      </label>
      <input
        id={id}
        aria-required={isRequired || undefined}
        aria-invalid={isInvalid || undefined}
        className={cn(
          'h-11 w-full rounded-[10px] border bg-brand-divider px-3.5 text-base text-brand-ink outline-none focus:bg-white lg:h-10 lg:text-ui',
          'motion-safe:transition-[border-color,background-color] motion-safe:duration-150',
          isFilled && 'pt-3.5',
          isInvalid ? 'border-brand-alert' : 'border-transparent hover:not-focus:border-brand-row-border focus:border-brand-control',
          className,
        )}
        {...props}
      />
    </span>
  )
}
