import { Skeleton } from '@astryxdesign/core/Skeleton'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { env } from '@/shared/config/env'
import { PanelMessage } from './panel-message'
import type { Draft, DraftProfile } from './schema'

export type PreviewState =
  | { kind: 'empty'; onStart: () => void }
  | { kind: 'loading'; label: string }
  | { kind: 'error'; title: string; message: string; action: { label: string; onClick: () => void } }
  | { kind: 'ready'; draft: Draft; profile: DraftProfile | undefined; pendingLabel: string | null }

const statusLabels: Record<string, string> = {
  ready: 'Готов к проверке юристом',
  needs_input: 'Нужно уточнить данные',
}

export function DraftPreviews({ state }: { state: PreviewState }) {
  const draft = state.kind === 'ready' ? state.draft : null
  const pendingLabel = state.kind === 'loading' ? state.label : state.kind === 'ready' ? state.pendingLabel : null

  return (
    <section aria-labelledby="draft-preview-caption" aria-busy={pendingLabel !== null} className="flex flex-col gap-0.5">
      <div className={cn('grid gap-5 transition-opacity lg:grid-cols-3', state.kind === 'ready' && pendingLabel && 'opacity-50')}>
        {state.kind === 'ready' ? (
          <>
            <Sheet title="Проект акта">
              <ActSheet draft={state.draft} profile={state.profile} />
            </Sheet>
            <Sheet title="Основания и приложения">
              <BasesSheet draft={state.draft} />
            </Sheet>
            <Sheet title="Пояснительная записка">
              <NoteSheet draft={state.draft} />
            </Sheet>
          </>
        ) : (
          <>
            <Sheet>
              {state.kind === 'loading' ? (
                <SheetSkeleton seed={0} />
              ) : state.kind === 'error' ? (
                <PanelMessage title={state.title} description={state.message} action={state.action} />
              ) : (
                <PanelMessage
                  title="Здесь появится проект"
                  description="Выберите тип документа, опишите задачу и нажмите «Сгенерировать»."
                  action={{ label: 'Описать задачу', onClick: state.onStart }}
                />
              )}
            </Sheet>
            <Sheet isDesktopOnly>{state.kind === 'loading' && <SheetSkeleton seed={1} />}</Sheet>
            <Sheet isDesktopOnly>{state.kind === 'loading' && <SheetSkeleton seed={2} />}</Sheet>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 id="draft-preview-caption" className="text-ui text-brand-muted">
          Предпросмотр
        </h2>
        <p aria-live="polite" className="text-ui text-brand-muted">
          {pendingLabel ?? (draft && `Версия ${draft.version} · ${statusLabels[draft.status] ?? draft.status}`)}
        </p>
        {draft?.pdfUrl && (
          <a
            href={new URL(`${draft.pdfUrl}${draft.pdfUrl.includes('?') ? '&' : '?'}version=${draft.version}`, env.VITE_API_URL ?? window.location.origin).toString()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-ui font-semibold text-brand-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ring lg:ml-auto lg:min-h-0"
          >
            Открыть PDF
          </a>
        )}
      </div>
    </section>
  )
}

function Sheet({ title, isDesktopOnly = false, children }: { title?: string; isDesktopOnly?: boolean; children?: ReactNode }) {
  return (
    <article
      aria-label={title}
      className={cn(
        'flex flex-col gap-2.5 rounded-[10px] border border-brand-panel-border bg-white px-3.5 py-3 lg:h-[416px] lg:overflow-y-auto lg:overscroll-contain',
        isDesktopOnly && 'hidden lg:flex',
      )}
    >
      {title && <h3 className="text-ui-sm font-semibold text-brand-muted">{title}</h3>}
      {children}
    </article>
  )
}

function SheetSkeleton({ seed }: { seed: number }) {
  return (
    <div aria-hidden className="flex flex-col gap-2">
      {Array.from({ length: 9 }, (_, index) => (
        <Skeleton
          key={index}
          index={seed * 9 + index}
          height={index === 1 ? 22 : 12}
          width={index % 3 === 2 ? '70%' : '100%'}
          radius={2}
        />
      ))}
    </div>
  )
}

function Missing({ children = 'не заполнено' }: { children?: string }) {
  return <span className="text-brand-muted">[{children}]</span>
}

function ActSheet({ draft, profile }: { draft: Draft; profile: DraftProfile | undefined }) {
  return (
    <div className="flex flex-col gap-2 text-ui-sm text-black">
      <header className="flex flex-col items-center gap-1 text-center">
        <p className="text-ui-sm font-semibold uppercase">{draft.issuer}</p>
        {profile && <p className="text-ui font-bold tracking-[0.2em]">{profile.printedKind}</p>}
        <p className="text-ui-sm text-brand-muted">
          от ____________ № ______{profile?.numberSuffix}
        </p>
        <p className="text-ui-sm text-brand-muted">г. {draft.place ?? 'Калининград'}</p>
      </header>
      <p className="text-ui-sm text-center font-semibold">{draft.title ?? <Missing>заголовок</Missing>}</p>
      {draft.preamble && <p className="text-ui-sm">{draft.preamble}</p>}
      {profile?.operativeFormula && <p className="text-ui-sm font-medium">{profile.operativeFormula}</p>}
      {draft.clauses.length === 0 ? (
        <Missing>пункты</Missing>
      ) : (
        <ol className="flex flex-col gap-1.5">
          {draft.clauses.map((clause, index) => (
            <li key={clause.id || index} className="flex flex-col gap-1">
              <p className="text-ui-sm">
                {clause.number || index + 1}. {clause.text ?? <Missing />}
              </p>
              {clause.subclauses.map((subclause, subIndex) => (
                <p key={subclause.id || subIndex} className="pl-3 text-ui-sm">
                  {subclause.number} {subclause.text ?? <Missing />}
                </p>
              ))}
              {(clause.executor || clause.deadline) && (
                <p className="text-ui-sm text-brand-muted">
                  {[clause.executor, clause.deadline && `срок: ${clause.deadline}`].filter(Boolean).join(' · ')}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
      <p className="text-ui-sm mt-2 flex justify-between gap-3">
        <span>{draft.signature.position ?? <Missing>должность</Missing>}</span>
        <span className="shrink-0">{draft.signature.name ?? <Missing>И.О. Фамилия</Missing>}</span>
      </p>
    </div>
  )
}

function BasesSheet({ draft }: { draft: Draft }) {
  return (
    <div className="flex flex-col gap-3 text-ui-sm text-black">
      {draft.legalBases.length === 0 && <p className="text-ui-sm text-brand-muted">Правовые основания в проекте пока не заполнены.</p>}
      {draft.legalContext && (
        <section aria-label="Проверка правовых оснований" className="flex flex-col gap-2">
          <h4 className="text-ui font-semibold">Проверка оснований сервером</h4>
          {draft.legalContext.notes.map((note, index) => <p key={index} className="text-ui-sm text-brand-nav-idle">{note}</p>)}
          {draft.legalContext.references.map((check, index) => (
            <p key={index} className="text-ui-sm">
              <strong>{check.reference.raw || check.reference.title || [check.reference.act_type, check.reference.number, check.reference.date].filter(Boolean).join(' ') || 'Правовое основание'}</strong>
              {' — '}{check.status === 'found' ? 'найдено в базе' : check.status === 'similar' ? 'найдены только похожие акты, применимость не подтверждена' : 'не найдено в базе'}.
              {check.note && ` ${check.note}`}
            </p>
          ))}
        </section>
      )}
      {draft.legalBases.length > 0 && (
        <ul className="flex list-disc flex-col gap-1 pl-3.5">
          {draft.legalBases.map((base, index) => (
            <li key={index}>
              {[base.kind, base.date && `от ${base.date}`, base.number && `№ ${base.number}`].filter(Boolean).join(' ')}
              {base.title && ` «${base.title}»`}
            </li>
          ))}
        </ul>
      )}
      {draft.attachments.map((attachment, index) => (
        <div key={attachment.id || index} className="flex flex-col gap-1">
          {attachment.mark && <p className="text-ui-sm text-right text-brand-muted">{attachment.mark}</p>}
          <p className="text-ui-sm font-semibold">{attachment.title ?? `Приложение ${index + 1}`}</p>
          <p className="text-ui-sm whitespace-pre-line">{attachment.text ?? <Missing>содержание</Missing>}</p>
        </div>
      ))}
    </div>
  )
}

function NoteSheet({ draft }: { draft: Draft }) {
  const executor = [draft.executor.name, draft.executor.phone, draft.executor.department].filter(Boolean).join(', ')

  return (
    <div className="flex flex-col gap-2 text-ui-sm text-black">
      <p className="text-ui-sm text-center font-semibold">{draft.note.title ?? 'Пояснительная записка'}</p>
      {draft.note.checks.length > 0 ? (
        <ul className="flex list-disc flex-col gap-1 pl-3.5">
          {draft.note.checks.map((check, index) => (
            <li key={index}>{check.text}</li>
          ))}
        </ul>
      ) : (
        <p className="text-ui-sm text-brand-muted">Пункты записки сервер пока не заполнил.</p>
      )}
      <p className="text-ui-sm">
        <span className="text-brand-muted">Исполнитель: </span>
        {executor || <Missing />}
      </p>
      {draft.reviewFlags.length > 0 && (
        <ul className="mt-1 flex flex-col gap-1.5">
          {draft.reviewFlags.map((flag) => (
            <li key={flag.code} className="rounded-[4px] border border-brand-medium-border bg-brand-medium-bg px-2 py-1 text-brand-medium-text">
              {flag.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
