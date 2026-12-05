import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { draftFileUrl } from './draft-download'
import { DraftDownloadMenu } from './draft-download-menu'
import { PanelMessage } from './panel-message'
import { pdfPagesQuery } from './pdf-pages'
import type { Draft, DraftProfile } from './schema'

export type PreviewState =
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
  const pdf = useQuery({ ...pdfPagesQuery(draft ? draftFileUrl(draft, 'pdf') : ''), enabled: draft !== null })
  const pages = draft ? pdf.data : undefined

  return (
    <section aria-labelledby="draft-preview-caption" aria-busy={pendingLabel !== null} className="flex flex-col gap-0.5">
      <div className={cn('grid gap-5 transition-opacity lg:grid-cols-3', state.kind === 'ready' && pendingLabel && 'opacity-50')}>
        {state.kind === 'ready' ? (
          <>
            {pages ? (
              <article aria-label="Проект акта" className="overflow-hidden rounded-[10px] border border-brand-panel-border bg-white">
                {pages.map((page, index) => (
                  <img
                    key={index}
                    src={page.src}
                    width={page.width}
                    height={page.height}
                    alt=""
                    className={cn('block h-auto w-full', index > 0 && 'border-t border-brand-panel-border')}
                  />
                ))}
                <div className="sr-only">
                  <ActSheet draft={state.draft} profile={state.profile} />
                </div>
              </article>
            ) : (
              <Sheet title="Проект акта">
                {pdf.isError ? <ActSheet draft={state.draft} profile={state.profile} /> : <SheetSkeleton seed={0} />}
              </Sheet>
            )}
            <Sheet title="Основания и приложения" isStretched={Boolean(pages)}>
              <BasesSheet draft={state.draft} />
            </Sheet>
            <Sheet title="Пояснительная записка" isStretched={Boolean(pages)}>
              <NoteSheet draft={state.draft} />
            </Sheet>
          </>
        ) : (
          <>
            <Sheet>
              {state.kind === 'loading' ? (
                <SheetSkeleton seed={0} />
              ) : (
                <PanelMessage title={state.title} description={state.message} action={state.action} />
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
        {state.kind === 'ready' && <DraftDownloadMenu draft={state.draft} />}
      </div>
    </section>
  )
}

type SheetProps = { title?: string; isDesktopOnly?: boolean; isStretched?: boolean; children?: ReactNode }

function Sheet({ title, isDesktopOnly = false, isStretched = false, children }: SheetProps) {
  return (
    <article
      aria-label={title}
      className={cn(
        'flex flex-col gap-2.5 rounded-[10px] border border-brand-panel-border bg-white px-3.5 py-3 scrollbar-none lg:overflow-y-auto lg:overscroll-contain',
        isStretched ? 'lg:h-0 lg:min-h-full' : 'lg:h-[416px]',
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
    <div className="flex flex-col gap-2 text-ui-sm text-brand-ink">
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
    <div className="flex flex-col gap-3 text-ui-sm text-brand-ink">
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
    <div className="flex flex-col gap-2 text-ui-sm text-brand-ink">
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
