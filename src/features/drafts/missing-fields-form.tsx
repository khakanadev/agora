import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '@astryxdesign/core/Toast'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { answerDraft, errorMessage } from './api'
import { draftQuery, recentDraftsQuery } from './queries'
import type { Draft } from './schema'

export function MissingFieldsForm({ draft }: { draft: Draft }) {
  const queryClient = useQueryClient()
  const showToast = useToast()
  const [submitted, setSubmitted] = useState<Record<string, string>>({})
  const [result, setResult] = useState<string | null>(null)
  const resultRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (result) resultRef.current?.focus()
  }, [result])
  const isPending = useIsMutating({ mutationKey: ['drafts', 'write'] }) > 0
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [progress, setProgress] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const answer = useMutation({
    mutationKey: ['drafts', 'write'],
    mutationFn: (filled: Record<string, string>) => answerDraft(draft.id, filled, setProgress),
    onSuccess: (updated, sent) => {
      const remaining = updated.missingFields.filter((field) => field.path in sent)
      const message = remaining.length > 0
        ? `Версия ${updated.version} сохранена. Осталось уточнить ${remaining.length} из отправленных ответов. Ответ сохранён ниже. Причина — в «Основаниях и приложениях».`
        : `Версия ${updated.version} сохранена. Отправленные уточнения приняты.`
      setSubmitted((current) => ({ ...current, ...sent }))
      setResult(message)
      showToast({ uniqueID: `draft-answers-${draft.id}`, body: `Версия ${updated.version} сохранена. ${remaining.length > 0 ? 'Сервер оставил вопросы к ответам.' : 'Уточнения приняты.'}` })
      queryClient.setQueryData(draftQuery(updated.id).queryKey, updated)
      void queryClient.invalidateQueries({ queryKey: recentDraftsQuery().queryKey })
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (isPending) return
    const filled = Object.fromEntries(
      draft.missingFields.flatMap(({ path }) => {
        const value = answers[path]?.trim()
        return value && value !== submitted[path] ? [[path, value]] : []
      }),
    )
    if (Object.keys(filled).length === 0) {
      setNotice('Ответьте хотя бы на один вопрос')
      return
    }
    setNotice(null)
    setResult(null)
    setProgress('Отправляем уточнения…')
    answer.mutate(filled)
  }

  const error = notice ?? (answer.isError ? errorMessage(answer.error, 'Не удалось отправить ответы. Попробуйте ещё раз.') : null)

  return (
    <form
      onSubmit={submit}
      aria-labelledby="draft-questions-title"
      className="flex flex-col gap-2.5 rounded-[8px] border border-brand-medium-border bg-brand-medium-bg p-2.5"
    >
      <h2 id="draft-questions-title" className="text-ui font-semibold text-black">
        Нужно уточнить · {draft.missingFields.length}
      </h2>
      {result && <p ref={resultRef} tabIndex={-1} role="status" className="text-ui text-brand-ink outline-none">{result}</p>}
      {draft.missingFields.some((field) => field.path === '/legal_bases') && (
        <p className="text-ui text-brand-nav-idle">
          Укажите вид, дату, номер акта и положение о полномочиях. Результат проверки — в «Основаниях и приложениях».
        </p>
      )}
      {draft.missingFields.map((field) => (
        <label key={field.path} className="flex flex-col gap-1">
          <span className="text-ui font-medium text-black lg:text-ui-sm">{field.question}</span>
          <textarea
            rows={2}
            disabled={isPending}
            value={answers[field.path] ?? ''}
            onChange={(event) => {
              setNotice(null)
              setAnswers((current) => ({ ...current, [field.path]: event.target.value }))
            }}
            className="field-sizing-content min-h-11 resize-none rounded-[4px] border border-brand-input-border bg-white px-2 py-1.5 text-base text-black outline-none placeholder:text-brand-muted focus:border-brand-control lg:text-ui-sm"
          />
        </label>
      ))}
      {answer.isPending && <p role="status" className="text-ui text-brand-muted">{progress || 'Подключаемся…'}</p>}
      {error && (
        <p role="alert" className="text-ui-sm text-brand-high-text">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending || !draft.missingFields.some(({ path }) => answers[path]?.trim() && answers[path]?.trim() !== submitted[path])}
        aria-disabled={isPending}
        className="h-11 rounded-[4px] bg-brand-primary text-ui font-semibold text-white transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-progress aria-disabled:opacity-80 lg:h-[30px] lg:text-ui-sm"
      >
        {answer.isPending ? 'Обновляем проект…' : 'Ответить'}
      </button>
    </form>
  )
}
