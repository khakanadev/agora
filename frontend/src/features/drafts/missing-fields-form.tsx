import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@astryxdesign/core/Toast'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { answerDraft, errorMessage } from './api'
import { draftQuery, recentDraftsQuery } from './queries'
import { draftContentKey, type Draft, type MissingField, type RegistryAct } from './schema'
import { useDraftProgress } from './use-draft-progress'

type AnswerOutcome = {
  version: number
  accepted: number
  total: number
  rejected: MissingField[]
  notes: string[]
  changed: boolean
}

export function MissingFieldsForm({ draft }: { draft: Draft }) {
  const queryClient = useQueryClient()
  const showToast = useToast()
  const [submitted, setSubmitted] = useState<Record<string, string>>({})
  const [outcome, setOutcome] = useState<AnswerOutcome | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const isPending = useIsMutating({ mutationKey: ['drafts', 'write'] }) > 0
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState<string | null>(null)
  const progress = useDraftProgress(isPending)

  const currentOutcome = outcome?.version === draft.version ? outcome : null
  useEffect(() => {
    if (currentOutcome) resultRef.current?.focus()
  }, [currentOutcome])
  const rejectedPaths = new Set(currentOutcome?.rejected.map((field) => field.path) ?? [])
  const hasRejected = rejectedPaths.size > 0
  const suggestions = draft.missingFields.some((field) => field.path === '/legal_bases') ? collectActSuggestions(draft) : []

  const answer = useMutation({
    mutationKey: ['drafts', 'write'],
    mutationFn: (filled: Record<string, string>) => answerDraft(draft.id, filled, progress.update),
    onSuccess: (updated, sent) => {
      const rejected = updated.missingFields.filter((field) => field.path in sent)
      const total = Object.keys(sent).length
      const accepted = total - rejected.length
      setSubmitted((current) => ({ ...current, ...sent }))
      setOutcome({
        version: updated.version,
        accepted,
        total,
        rejected,
        notes: rejected.some((field) => field.path === '/legal_bases') ? updated.legalContext?.notes ?? [] : [],
        changed: draftContentKey(updated) !== draftContentKey(draft),
      })
      showToast({
        uniqueID: `draft-answers-${draft.id}`,
        body: rejected.length > 0
          ? `Версия ${updated.version} сохранена. Не применено ответов: ${rejected.length}.`
          : `Версия ${updated.version} сохранена. Уточнения приняты.`,
      })
      queryClient.setQueryData(draftQuery(updated.id).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: recentDraftsQuery().queryKey })
    },
  })

  const canSubmit = draft.missingFields.some(({ path }) => {
    const value = answers[path]?.trim()
    return Boolean(value) && (value !== submitted[path] || rejectedPaths.has(path))
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (isPending) return
    const filled = Object.fromEntries(
      draft.missingFields.flatMap(({ path }) => {
        const value = answers[path]?.trim()
        return value && (value !== submitted[path] || rejectedPaths.has(path)) ? [[path, value]] : []
      }),
    )
    if (Object.keys(filled).length === 0) {
      setNotice('Ответьте хотя бы на один вопрос')
      return
    }
    setNotice(null)
    setOutcome(null)
    progress.start('Отправляем уточнения…')
    answer.mutate(filled)
  }

  const error = notice ?? (answer.isError ? errorMessage(answer.error, 'Не удалось отправить ответы. Попробуйте ещё раз.') : null)

  return (
    <form
      onSubmit={submit}
      aria-labelledby="draft-questions-title"
      className="flex flex-col gap-3 rounded-[10px] border border-brand-panel-border bg-brand-panel-bg px-3.5 py-3"
    >
      <h2 id="draft-questions-title" className="flex items-center gap-2 text-ui font-semibold text-brand-ink">
        Нужно уточнить
        <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[3px] border border-brand-medium-border bg-brand-medium-bg px-1 text-ui-sm font-semibold">{draft.missingFields.length}</span>
      </h2>
      {currentOutcome && (
        <div ref={resultRef} tabIndex={-1} role="status" className="flex flex-col gap-1 rounded-[4px] border border-brand-input-border bg-white px-2 py-1.5 outline-none">
          <p className="text-ui font-medium text-brand-ink">{outcomeSummary(currentOutcome)}</p>
          {currentOutcome.notes.length > 0 && (
            <ul className="flex list-disc flex-col gap-0.5 pl-3.5 text-ui-sm text-brand-nav-idle">
              {currentOutcome.notes.map((note, index) => <li key={index}>{note}</li>)}
            </ul>
          )}
        </div>
      )}
      {draft.missingFields.some((field) => field.path === '/legal_bases') && (
        <p className="text-ui text-brand-nav-idle">
          Сервер включает в основание только акты, найденные в его реестре. Укажите вид, дату и номер либо подставьте акт из реестра ниже.
        </p>
      )}
      {draft.missingFields.map((field) => (
        <label key={field.path} className="flex flex-col gap-1">
          <span className="text-ui font-medium text-brand-ink">{field.question}</span>
          <textarea
            rows={2}
            disabled={isPending}
            value={answers[field.path] ?? ''}
            onChange={(event) => {
              setNotice(null)
              setAnswers((current) => ({ ...current, [field.path]: event.target.value }))
            }}
            className="field-sizing-content min-h-11 resize-none rounded-[8px] border border-brand-input-border bg-white px-3 py-2 text-base text-brand-ink outline-none transition-colors placeholder:text-brand-muted hover:not-focus:border-brand-row-border focus:border-brand-control lg:min-h-[30px] lg:py-[5px] lg:text-ui"
          />
          {rejectedPaths.has(field.path) && (
            <span className="text-ui-sm text-brand-high-text">
              Ответ не применён. {field.path === '/legal_bases' ? 'Акта нет в реестре сервера — уточните реквизиты или подставьте найденный акт.' : 'Попробуйте переформулировать ответ.'}
            </span>
          )}
        </label>
      ))}
      {suggestions.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-[4px] border border-brand-input-border bg-white p-2">
          <p className="text-ui font-medium text-brand-ink">Акты из реестра сервера</p>
          <p className="text-ui-sm text-brand-nav-idle">
            Нажмите на акт, чтобы подставить его реквизиты в ответ. Похожий акт проверьте на применимость.
          </p>
          {suggestions.map(({ act, exact }) => (
            <button
              key={act.source_url ?? `${act.act_type}-${act.number}-${act.date}`}
              type="button"
              disabled={isPending}
              onClick={() => {
                setNotice(null)
                setAnswers((current) => ({ ...current, '/legal_bases': actAnswer(act) }))
              }}
              className="flex min-h-11 w-full flex-col items-start gap-0.5 rounded-[4px] border border-brand-row-border bg-brand-row-bg px-2 py-1.5 text-left transition-colors hover:bg-brand-row-selected-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 lg:min-h-0"
            >
              <span className="text-ui-sm font-semibold text-brand-control">{exact ? 'Точное совпадение' : 'Похожий акт'}</span>
              <span className="text-ui-sm text-brand-ink">{actAnswer(act)}</span>
            </button>
          ))}
        </div>
      )}
      {answer.isPending && <p role="status" className="text-ui text-brand-muted">{progress.label('Подключаемся…')}</p>}
      {error && (
        <p role="alert" className="text-ui-sm text-brand-high-text">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending || !canSubmit}
        aria-disabled={isPending}
        className="h-11 rounded-[4px] bg-brand-primary px-4 text-ui font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-progress aria-disabled:opacity-80 lg:h-[30px] lg:self-end lg:text-ui-sm"
      >
        {answer.isPending ? 'Обновляем проект…' : hasRejected ? 'Отправить снова' : 'Ответить'}
      </button>
    </form>
  )
}

function outcomeSummary(outcome: AnswerOutcome) {
  if (!outcome.changed) {
    return `Сервер сохранил версию ${outcome.version}, но текст проекта не изменился. Переформулируйте ответ или опишите правку в поле «Доработать».`
  }
  if (outcome.rejected.length === 0) return `Версия ${outcome.version} сохранена. Ответов принято: ${outcome.accepted}.`
  return `Версия ${outcome.version} сохранена. Принято ${outcome.accepted} из ${outcome.total}.`
}

function collectActSuggestions(draft: Draft) {
  const seen = new Set<string>()
  return (draft.legalContext?.references ?? [])
    .flatMap((check) => [
      ...(check.matched_act ? [{ act: check.matched_act, exact: true }] : []),
      ...check.similar_acts.map((act) => ({ act, exact: false })),
    ])
    .filter(({ act }) => {
      const key = act.source_url ?? `${act.act_type}-${act.number}-${act.date}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
}

function actAnswer(act: RegistryAct) {
  return [
    act.act_type,
    act.issuer,
    act.date && `от ${toRuDate(act.date)}`,
    act.number && `№ ${act.number}`,
    act.title && `«${act.title}»`,
  ].filter(Boolean).join(' ')
}

function toRuDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return match ? `${match[3]}.${match[2]}.${match[1]}` : value
}
