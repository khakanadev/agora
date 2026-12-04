import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useQuery } from '@tanstack/react-query'
import { draftTypeOptions } from './dictionaries'
import { MissingFieldsForm } from './missing-fields-form'
import { PanelMessage } from './panel-message'
import { draftProfilesQuery } from './queries'
import { RecentDrafts } from './recent-drafts'
import type { Draft, DraftType, Requisites } from './schema'
import { TemplateSheet } from './template-sheet'

type TemplatePanelProps = {
  type: DraftType | null
  onTypeChange: (type: DraftType) => void
  draft: Draft | undefined
  requisites: Requisites
  onRequisiteChange: (key: keyof Requisites, value: string) => void
  recent: { onOpen: (id: string) => void; onStart: () => void } | null
}

export function TemplatePanel({ type, onTypeChange, draft, requisites, onRequisiteChange, recent }: TemplatePanelProps) {
  const profiles = useQuery(draftProfilesQuery())
  const profile = profiles.data?.find((item) => item.type === type)
  const hasQuestions = draft !== undefined && draft.missingFields.length > 0

  return (
    <section aria-labelledby="draft-template-caption" className="flex flex-col gap-0.5">
      <div className="flex flex-col gap-3 rounded-[10px] border border-brand-input-border bg-white px-3.5 py-3 lg:h-[416px] lg:overflow-y-auto lg:overscroll-contain">
        {hasQuestions && <MissingFieldsForm key={draft.id} draft={draft} />}

        {profiles.isError ? (
          <PanelMessage
            title="Не удалось загрузить шаблоны"
            description="Проверьте подключение и попробуйте ещё раз."
            action={{ label: profiles.isRefetching ? 'Загружаем…' : 'Повторить', onClick: () => profiles.refetch() }}
          />
        ) : !profiles.data ? (
          <div aria-busy="true" aria-label="Загрузка шаблона" className="flex flex-col gap-2.5">
            {Array.from({ length: 7 }, (_, index) => (
              <Skeleton key={index} index={index} height={index === 0 ? 28 : 14} radius={2} />
            ))}
          </div>
        ) : profiles.data.length === 0 ? (
          <PanelMessage
            title="Шаблонов пока нет"
            description="Сервер не вернул ни одного профиля акта."
            action={{ label: 'Обновить', onClick: () => profiles.refetch() }}
          />
        ) : profile ? (
          <TemplateSheet profile={profile} isReadOnly={Boolean(draft)} requisites={draft ? {
            signerPosition: draft.signature.position ?? '',
            signerName: draft.signature.name ?? '',
            executorName: draft.executor.name ?? '',
            executorPhone: draft.executor.phone ?? '',
          } : requisites} onRequisiteChange={onRequisiteChange} />
        ) : (
          <TypePicker onSelect={onTypeChange} />
        )}

        {recent && <RecentDrafts onOpen={recent.onOpen} onStart={recent.onStart} />}
      </div>
      <h2 id="draft-template-caption" className="text-ui text-brand-muted">
        Шаблон
      </h2>
    </section>
  )
}

function TypePicker({ onSelect }: { onSelect: (type: DraftType) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-ui font-semibold text-black">Выберите тип документа</p>
      <p className="text-ui-md text-brand-muted">Покажем структуру акта и что нужно заполнить.</p>
      <ul className="flex flex-col gap-2">
        {draftTypeOptions.map((option) => (
          <li key={option.value}>
            <button
              type="button"
              onClick={() => onSelect(option.value)}
              className="flex min-h-11 w-full items-center rounded-[8px] border border-brand-row-border bg-brand-row-bg px-3 text-left text-ui font-medium text-black transition-colors hover:bg-brand-row-selected-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:min-h-9"
            >
              {option.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
