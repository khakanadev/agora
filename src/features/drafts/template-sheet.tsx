import { cn } from '@/lib/utils'
import { requiredFieldLabels } from './dictionaries'
import type { DraftProfile, Requisites } from './schema'

type TemplateSheetProps = {
  isReadOnly?: boolean
  profile: DraftProfile
  requisites: Requisites
  onRequisiteChange: (key: keyof Requisites, value: string) => void
}

const anatomy = ['title', 'legal_bases', 'clauses', 'signature_block', 'executor']

export function TemplateSheet({ profile, requisites, onRequisiteChange, isReadOnly = false }: TemplateSheetProps) {
  const required = new Set(profile.requiredFields)
  const extraFields = profile.requiredFields.filter((field) => !anatomy.includes(field))

  return (
    <div className="flex flex-col gap-2.5 text-ui-sm text-black">
      <header className="flex flex-col items-center gap-1 text-center">
        <p className="text-ui-sm font-semibold uppercase">{profile.issuer}</p>
        <p className="text-ui font-bold tracking-[0.2em]">{profile.printedKind}</p>
        <p className="text-ui-sm text-brand-muted">
          от ____________ № ______{profile.numberSuffix}
        </p>
        <p className="text-ui-sm text-brand-muted">г. Калининград</p>
      </header>

      {required.has('title') && <Slot field="title" isCentered />}
      {required.has('legal_bases') && <Slot field="legal_bases" />}
      {profile.operativeFormula && <p className="text-ui-sm font-medium">{profile.operativeFormula}</p>}
      {required.has('clauses') && (
        <p className="text-ui-sm flex items-baseline gap-1.5">
          1.
          <Slot field="clauses" />
        </p>
      )}
      {extraFields.map((field) => (
        <Slot key={field} field={field} />
      ))}

      {required.has('signature_block') && (
        <fieldset className="mt-1 flex flex-col gap-1.5">
          <legend className="mb-1.5 font-semibold text-brand-muted">Подпись</legend>
          <BlankInput
            isReadOnly={isReadOnly}
            label="Должность подписанта"
            value={requisites.signerPosition}
            onChange={(value) => onRequisiteChange('signerPosition', value)}
            autoComplete="organization-title"
          />
          <BlankInput
            isReadOnly={isReadOnly}
            label="Подписант, И.О. Фамилия"
            value={requisites.signerName}
            onChange={(value) => onRequisiteChange('signerName', value)}
            autoComplete="off"
          />
        </fieldset>
      )}

      {required.has('executor') && (
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 font-semibold text-brand-muted">Исполнитель</legend>
          <BlankInput
            isReadOnly={isReadOnly}
            label="ФИО исполнителя"
            value={requisites.executorName}
            onChange={(value) => onRequisiteChange('executorName', value)}
            autoComplete="name"
          />
          <BlankInput
            isReadOnly={isReadOnly}
            label="Телефон исполнителя"
            value={requisites.executorPhone}
            onChange={(value) => onRequisiteChange('executorPhone', value)}
            autoComplete="tel"
            type="tel"
            inputMode="tel"
          />
        </fieldset>
      )}

      <p className="text-ui-sm text-brand-muted">
        {isReadOnly ? 'Реквизиты текущего проекта. Для изменения ответьте на уточнения или опишите правку в поле доработки.' : 'Подпись и исполнителя запомним для следующих проектов. Пустые поля сервер уточнит вопросом.'}
      </p>
    </div>
  )
}

function Slot({ field, isCentered = false }: { field: string; isCentered?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex w-fit rounded-[3px] border border-dashed border-brand-type-border bg-brand-type-bg px-2 py-0.5 font-semibold text-brand-control',
        isCentered && 'mx-auto',
      )}
    >
      {requiredFieldLabels[field] ?? field}
    </span>
  )
}

type BlankInputProps = {
  isReadOnly: boolean
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
  type?: 'text' | 'tel'
  inputMode?: 'text' | 'tel'
}

function BlankInput({ label, value, onChange, autoComplete, isReadOnly, type = 'text', inputMode = 'text' }: BlankInputProps) {
  return (
    <label className="flex flex-col">
      <span className="sr-only">{label}</span>
      <input
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        autoComplete={autoComplete}
        enterKeyHint="next"
        readOnly={isReadOnly}
        maxLength={type === 'tel' ? 64 : 255}
        className="h-11 w-full border-b border-dashed border-brand-type-border bg-transparent text-base text-black outline-none placeholder:text-brand-muted focus:border-solid focus:border-brand-control lg:h-6 lg:text-ui-sm"
      />
    </label>
  )
}
