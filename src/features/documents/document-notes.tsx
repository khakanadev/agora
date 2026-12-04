import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { useId, useState, type FormEvent, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'
import { errorMessage } from '@/features/drafts/api'
import { DictationButton } from '@/shared/speech/dictation-button'
import { createNote, deleteNote, documentNotesQuery, noteTextMax, sortNotes, updateNote, type DocumentNote } from './notes'

const noteTime = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const fieldClass = cn(
  'field-sizing-content max-h-60 min-h-20 w-full resize-none rounded-[10px] border border-brand-control bg-brand-row-bg py-2.5 pr-12 pl-3 text-base text-brand-ink outline-none placeholder:text-brand-muted lg:text-ui',
  'motion-safe:transition-[border-color,background-color,box-shadow] motion-safe:duration-150 hover:border-brand-primary hover:bg-white focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-row-border',
)

const primaryButtonClass =
  'inline-flex h-11 items-center justify-center rounded-[4px] bg-brand-primary px-4 text-ui-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 lg:h-[30px] lg:px-3'

const quietButtonClass =
  'inline-flex h-11 items-center justify-center rounded-[4px] px-3 text-ui-sm font-semibold text-brand-nav-idle transition-colors hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-ring lg:h-[30px]'

const iconButtonClass =
  'inline-flex size-11 items-center justify-center rounded-[6px] text-brand-muted transition-colors hover:bg-brand-row-selected-bg hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 lg:size-7'

function submitOnModEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
  if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey) || event.nativeEvent.isComposing) return
  event.preventDefault()
  event.currentTarget.form?.requestSubmit()
}

export function DocumentNotes({ documentId }: { documentId: string }) {
  const queryClient = useQueryClient()
  const notes = useQuery(documentNotesQuery(documentId))
  const titleId = useId()
  const [draft, setDraft] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const queryKey = documentNotesQuery(documentId).queryKey

  const replace = (next: (current: DocumentNote[]) => DocumentNote[]) => queryClient.setQueryData(queryKey, (current) => next(current ?? []))

  const create = useMutation({
    mutationFn: (text: string) => createNote(documentId, text),
    onSuccess: (note) => {
      replace((current) => [note, ...current])
      setDraft('')
      setNotice(null)
    },
    onError: (error) => setNotice(errorMessage(error, 'Не удалось сохранить заметку. Попробуйте ещё раз.')),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (create.isPending) return
    if (!draft.trim()) {
      setNotice('Напишите текст заметки')
      return
    }
    create.mutate(draft)
  }

  const list = sortNotes(notes.data ?? [])
  const openCount = list.filter((note) => !note.isResolved).length

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3 rounded-[10px] border border-brand-panel-border bg-brand-panel-bg px-3.5 py-3">
      <h2 id={titleId} className="text-ui font-semibold text-brand-ink">
        Заметки{openCount > 0 && <span className="font-normal text-brand-accent"> · {openCount}</span>}
      </h2>

      <form onSubmit={submit} noValidate className="flex flex-col gap-2">
        <span className="group relative block">
          <textarea
            value={draft}
            maxLength={noteTextMax}
            disabled={create.isPending}
            onChange={(event) => {
              setDraft(event.target.value)
              setNotice(null)
            }}
            onKeyDown={submitOnModEnter}
            placeholder="На что обратить внимание в документе…"
            aria-invalid={notice ? true : undefined}
            aria-label="Новая заметка"
            className={fieldClass}
          />
          <DictationButton value={draft} onChange={setDraft} label="Новая заметка" isDisabled={create.isPending} className="absolute right-1.5 bottom-1.5" />
        </span>
        <div className="flex items-center justify-between gap-3">
          <p role={notice ? 'alert' : undefined} className={cn('text-ui-sm', notice ? 'text-brand-high-text' : 'text-brand-muted max-lg:hidden')}>
            {notice ?? 'Ctrl + Enter — сохранить'}
          </p>
          <button type="submit" disabled={create.isPending} className={cn(primaryButtonClass, 'ml-auto')}>
            {create.isPending ? 'Сохраняем…' : 'Добавить'}
          </button>
        </div>
      </form>

      {notes.isPending ? (
        <div aria-busy="true" aria-label="Загрузка заметок" className="flex flex-col gap-2">
          <Skeleton height={44} radius={2} />
          <Skeleton height={44} radius={2} />
        </div>
      ) : notes.isError ? (
        <p className="flex flex-wrap items-center gap-x-2 text-ui text-brand-high-text">
          Не удалось загрузить заметки.
          <button type="button" onClick={() => notes.refetch()} className="font-semibold text-brand-accent hover:text-brand-primary">
            Повторить
          </button>
        </p>
      ) : list.length === 0 ? (
        <p className="text-ui text-brand-muted">Заметок пока нет. Запишите вопросы, сроки или то, что нужно проверить.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-brand-divider border-t border-brand-divider">
          {list.map((note) => (
            <NoteItem key={note.id} documentId={documentId} note={note} onChange={replace} />
          ))}
        </ul>
      )}
    </section>
  )
}

type NoteItemProps = {
  documentId: string
  note: DocumentNote
  onChange: (next: (current: DocumentNote[]) => DocumentNote[]) => void
}

function NoteItem({ documentId, note, onChange }: NoteItemProps) {
  const [editText, setEditText] = useState<string | null>(null)
  const [isConfirmingDelete, setConfirmingDelete] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const update = useMutation({
    mutationFn: (changes: { text?: string; status?: 'open' | 'resolved' }) => updateNote(documentId, note.id, changes),
    onSuccess: (updated) => {
      onChange((current) => current.map((item) => (item.id === updated.id ? updated : item)))
      setEditText(null)
      setNotice(null)
    },
    onError: (error) => setNotice(errorMessage(error, 'Не удалось изменить заметку')),
  })

  const remove = useMutation({
    mutationFn: () => deleteNote(documentId, note.id),
    onSuccess: () => onChange((current) => current.filter((item) => item.id !== note.id)),
    onError: (error) => {
      setConfirmingDelete(false)
      setNotice(errorMessage(error, 'Не удалось удалить заметку'))
    },
  })

  const isBusy = update.isPending || remove.isPending

  const saveEdit = (event: FormEvent) => {
    event.preventDefault()
    if (editText === null || isBusy) return
    if (!editText.trim()) {
      setNotice('Напишите текст заметки')
      return
    }
    if (editText.trim() === note.text) {
      setEditText(null)
      return
    }
    update.mutate({ text: editText.trim() })
  }

  return (
    <li className="flex flex-col gap-1.5 py-3">
      {editText !== null ? (
        <form onSubmit={saveEdit} noValidate className="flex flex-col gap-2">
          <span className="group relative block">
            <textarea
              autoFocus
              value={editText}
              maxLength={noteTextMax}
              disabled={isBusy}
              onChange={(event) => {
                setEditText(event.target.value)
                setNotice(null)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') {
                  event.preventDefault()
                  setEditText(null)
                  setNotice(null)
                  return
                }
                submitOnModEnter(event)
              }}
              aria-label="Текст заметки"
              className={fieldClass}
            />
            <DictationButton value={editText} onChange={setEditText} label="Текст заметки" isDisabled={isBusy} className="absolute right-1.5 bottom-1.5" />
          </span>
          <div className="flex justify-end gap-1">
            <button type="button" onClick={() => setEditText(null)} className={quietButtonClass}>
              Отмена
            </button>
            <button type="submit" disabled={isBusy} className={primaryButtonClass}>
              {update.isPending ? 'Сохраняем…' : 'Сохранить'}
            </button>
          </div>
        </form>
      ) : (
        <p className={cn('text-ui whitespace-pre-wrap break-words', note.isResolved ? 'text-brand-muted' : 'text-brand-ink')}>{note.text}</p>
      )}

      {note.quote && (
        <blockquote className="border-l-2 border-brand-row-border pl-2 text-ui-sm text-brand-nav-idle italic">
          «{note.quote}»{note.page && <span className="not-italic"> · стр. {note.page}</span>}
        </blockquote>
      )}

      {isConfirmingDelete ? (
        <div role="group" aria-label="Подтверждение удаления" className="flex items-center gap-1">
          <span className="text-ui-sm text-brand-high-text">Удалить заметку?</span>
          <button type="button" disabled={isBusy} onClick={() => remove.mutate()} className={cn(quietButtonClass, 'text-brand-alert hover:text-brand-alert')}>
            {remove.isPending ? 'Удаляем…' : 'Удалить'}
          </button>
          <button type="button" disabled={isBusy} onClick={() => setConfirmingDelete(false)} className={quietButtonClass}>
            Отмена
          </button>
        </div>
      ) : (
        editText === null && (
          <div className="flex items-center gap-2">
            <span className="text-ui-sm text-brand-muted">
              {noteTime.format(new Date(note.createdAt))}
              {note.isResolved && <span className="text-brand-success"> · Обработана</span>}
            </span>
            <span className="ml-auto flex items-center gap-0.5">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => update.mutate({ status: note.isResolved ? 'open' : 'resolved' })}
                aria-label={note.isResolved ? 'Вернуть в работу' : 'Отметить обработанной'}
                title={note.isResolved ? 'Вернуть в работу' : 'Отметить обработанной'}
                className={iconButtonClass}
              >
                {note.isResolved ? <RotateCcw aria-hidden className="size-3.5" strokeWidth={2.25} /> : <Check aria-hidden className="size-4" strokeWidth={2.25} />}
              </button>
              <button type="button" disabled={isBusy} onClick={() => setEditText(note.text)} aria-label="Изменить заметку" title="Изменить" className={iconButtonClass}>
                <Pencil aria-hidden className="size-3.5" strokeWidth={2.25} />
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setConfirmingDelete(true)}
                aria-label="Удалить заметку"
                title="Удалить"
                className={cn(iconButtonClass, 'hover:bg-brand-high-bg hover:text-brand-alert')}
              >
                <Trash2 aria-hidden className="size-3.5" strokeWidth={2.25} />
              </button>
            </span>
          </div>
        )
      )}

      {notice && (
        <p role="alert" className="text-ui-sm text-brand-high-text">
          {notice}
        </p>
      )}
    </li>
  )
}
