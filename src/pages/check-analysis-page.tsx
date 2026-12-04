import { useEffect } from 'react'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { CircleAlert } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router'
import {
  analysisProgress,
  isRiskGroupRunning,
  riskGroupPercent,
  riskGroups,
  sectionStatus,
  type AnalysisProgress,
  type SectionStatus,
} from '@/features/checks/analysis-progress'
import { ActionButton, Panel, ProgressBar, SectionPanel, StatusMark } from '@/features/checks/analysis-ui'
import { PdfFileIcon } from '@/features/checks/pdf-file-icon'
import { documentTypeParts, requisites, signature } from '@/features/checks/report-details'
import type { CheckReport } from '@/features/checks/schema'
import { cancelCheck, startCheck, useDocumentCheck, type CheckState } from '@/features/checks/use-document-check'
import { cn } from '@/lib/utils'
import { formatBytes } from '@/shared/lib/format-bytes'

const doneRedirectDelay = 900

type ActiveState = Exclude<CheckState, { status: 'idle' | 'ready' }>

export function CheckAnalysisPage() {
  const state = useDocumentCheck()
  if (state.status === 'idle' || state.status === 'ready') return <Navigate to="/check" replace />
  return <Analysis state={state} />
}

function Analysis({ state }: { state: ActiveState }) {
  const navigate = useNavigate()
  const progress = analysisProgress(state)
  const report = state.status === 'done' ? state.report : null
  const isStopped = state.status === 'error'
  const status = (section: Parameters<typeof sectionStatus>[0]) => sectionStatus(section, progress, isStopped)

  useEffect(() => {
    if (!report) return
    const timer = window.setTimeout(() => navigate(`/check/${report.review_id}`, { replace: true }), doneRedirectDelay)
    return () => window.clearTimeout(timer)
  }, [report, navigate])

  const cancel = () => {
    cancelCheck()
    navigate('/check')
  }

  return (
    <div className="mx-auto w-full max-w-[1366px] px-4 pb-10 lg:px-16">
      <h1 className="sr-only" tabIndex={-1} data-page-title>
        Анализ документа
      </h1>

      <div className="mt-3 grid gap-5 lg:mt-3.75 lg:grid-cols-[400px_1fr] lg:gap-x-5 lg:gap-y-6.75">
        <Panel aria-label="Файл" className="flex min-h-26 items-center gap-3.5 lg:pr-5 lg:pl-4.75">
          <PdfFileIcon />
          <span className="mt-1.5 min-w-0 flex-1">
            <span className="block truncate text-sm text-brand-ink">{state.file.name}</span>
            <span className="mt-1 block text-ui text-brand-nav-idle">{formatBytes(state.file.size)}</span>
          </span>
          {report ? null : (
            <ActionButton tone="cancel" onClick={cancel} className="w-28">
              Отмена
            </ActionButton>
          )}
        </Panel>

        <TypeSection status={status('type')} report={report} />

        <div className="grid gap-5 lg:col-span-2 lg:grid-cols-2">
          <RequisitesSection status={status('requisites')} report={report} />
          <RisksSection status={status('risks')} progress={progress} report={report} />
        </div>

        <RecommendationsSection status={status('recommendations')} report={report} className="lg:col-span-2" />
      </div>

      {state.status === 'error' ? (
        <ErrorRow message={state.message} onCancel={cancel} />
      ) : (
        <OverallProgress progress={progress} />
      )}
    </div>
  )
}

function TypeSection({ status, report }: { status: SectionStatus; report: CheckReport | null }) {
  const parts = report ? documentTypeParts(report) : null

  return (
    <SectionPanel title="Тип документа" status={status} className="min-h-26">
      {parts ? (
        <p className="mt-4.75 flex flex-col gap-1 text-ui text-brand-ink lg:flex-row lg:items-center lg:gap-2.5">
          <span>{parts.family}</span>
          <TypeDivider />
          <span>{parts.kind}</span>
          <TypeDivider />
          <span>{parts.confidence}</span>
        </p>
      ) : (
        <ValuePlaceholder status={status} className="mt-6" />
      )}
    </SectionPanel>
  )
}

function TypeDivider() {
  return <span aria-hidden className="hidden h-px flex-1 translate-y-1 bg-brand-low-border lg:block" />
}

function ValuePlaceholder({ status, className }: { status: SectionStatus; className?: string }) {
  if (status === 'done' || status === 'running' || status === 'waiting') {
    return (
      <span aria-label="Результат появится в конце проверки" className={cn('block w-full max-w-60', className)}>
        <Skeleton height={12} radius={2} />
      </span>
    )
  }
  return <p className={cn('text-ui text-brand-muted', className)}>{placeholderText[status]}</p>
}

const placeholderText: Record<SectionStatus, string> = {
  pending: 'Начнётся после предыдущего шага',
  running: '',
  waiting: '',
  done: '',
  skipped: 'Не проверялось',
  stopped: 'Проверка прервана',
}

function RequisitesSection({ status, report }: { status: SectionStatus; report: CheckReport | null }) {
  const rows = report ? [...requisites(report), signature(report)] : placeholderRows

  return (
    <SectionPanel title="Статус и реквизиты" status={status} className="lg:min-h-49.75">
      <dl className="mt-5 flex flex-col gap-3.75">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start gap-3.5 text-ui text-brand-ink">
            {report ? <StatusMark kind={row.isFound ? 'found' : 'missing'} className={cn('mt-0.5', row.isFound && '-ml-0.5 mr-0.5')} /> : <StatusMark kind="waiting" className="mt-0.5" />}
            <dt className="shrink-0">{row.label}:</dt>
            <dd className="min-w-0 flex-1 pl-1.5 break-words">
              {report ? row.value : <RowPlaceholder status={status} />}
            </dd>
          </div>
        ))}
      </dl>
    </SectionPanel>
  )
}

function RowPlaceholder({ status }: { status: SectionStatus }) {
  if (status === 'done' || status === 'running' || status === 'waiting') return <ValuePlaceholder status={status} className="mt-1" />
  return <span className="text-brand-muted">—</span>
}

const placeholderRows = ['Номер документа', 'Дата принятия', 'Орган власти', 'Подпись'].map((label) => ({ label, value: '', isFound: false }))

function RisksSection({ status, progress, report }: { status: SectionStatus; progress: AnalysisProgress | null; report: CheckReport | null }) {
  const total = report?.counts.total ?? 0

  return (
    <SectionPanel title="Противоречия и риски" status={status} className="pb-2 lg:min-h-49.75">
      <p className="mt-5 text-ui text-brand-ink" aria-live="polite">
        {risksMessage(status, progress)}
      </p>
      <ul className="mt-1.5 flex flex-col">
        {riskGroups.map((group) => {
          const value = progress?.mode === 'waiting' ? null : riskGroupPercent(group.stages, progress)
          return (
            <li key={group.label} className="flex h-7.5 items-center gap-4">
              <ProgressBar label={group.label} value={value} isActive={isRiskGroupRunning(group.stages, progress)} className="h-3.5 flex-1" />
              <span className="w-7.5 text-center text-ui text-brand-ink tabular-nums">{value === null ? '…' : `${value}%`}</span>
            </li>
          )
        })}
      </ul>
      <p className="mt-1.25 flex items-center gap-3.5 text-ui text-brand-ink">
        {report ? (
          <StatusMark kind={total > 0 ? 'missing' : 'found'} />
        ) : (
          <StatusMark kind="waiting" />
        )}
        {report ? (total > 0 ? `Найдено замечаний: ${total}` : 'Ошибки не обнаружены') : 'Найденные ошибки покажем после сверки'}
      </p>
    </SectionPanel>
  )
}

function risksMessage(status: SectionStatus, progress: AnalysisProgress | null) {
  if (status === 'done') return 'Сверка с базой нормативных актов завершена'
  if (status === 'running' && progress?.mode === 'stages') return `${progress.message}…`
  if (status === 'waiting') return 'Сервер не сообщает этапы — ждём итог проверки…'
  if (status === 'skipped') return 'Сверка не проводилась'
  if (status === 'stopped') return 'Проверка прервана'
  return 'Сверка с базой нормативных актов начнётся после проверки реквизитов'
}

function RecommendationsSection({ status, report, className }: { status: SectionStatus; report: CheckReport | null; className?: string }) {
  const actions = report?.recommendations.slice(0, 3) ?? []

  return (
    <SectionPanel title="Формирование рекомендаций" status={status} className={cn('min-h-36 lg:min-h-49.75', className)}>
      {report && actions.length > 0 ? (
        <ul className="mt-4.5 flex flex-col gap-2.5 text-ui text-brand-ink">
          {actions.map((item) => (
            <li key={item.id}>{item.action}</li>
          ))}
        </ul>
      ) : (
        <p className="m-auto max-w-xl py-6 text-center text-ui text-brand-ink">
          {report ? 'Замечаний нет — документ можно отправлять на согласование.' : recommendationsHint(status)}
        </p>
      )}
    </SectionPanel>
  )
}

function recommendationsHint(status: SectionStatus) {
  if (status === 'running') return 'Считаем оценку и готовим рекомендации по правкам…'
  if (status === 'stopped') return 'Проверка прервана — рекомендации не сформированы.'
  if (status === 'skipped') return 'Рекомендации не сформированы.'
  return 'Саммари и рекомендации по правкам появятся сразу после проверки рисков.'
}

function OverallProgress({ progress }: { progress: AnalysisProgress | null }) {
  const value = overallValue(progress)

  return (
    <div className="mt-7 flex items-center gap-4">
      <ProgressBar label="Общий ход проверки" value={value} className="h-5 flex-1" />
      <span className="w-8.75 text-right text-ui text-brand-ink tabular-nums" aria-hidden>
        {value === null ? '…' : `${value}%`}
      </span>
    </div>
  )
}

function overallValue(progress: AnalysisProgress | null) {
  if (!progress || progress.mode === 'upload') return 0
  if (progress.mode === 'done') return 100
  if (progress.mode === 'waiting') return null
  return Math.round(progress.percent)
}

function ErrorRow({ message, onCancel }: { message: string; onCancel: () => void }) {
  return (
    <div role="alert" className="mt-7 flex flex-col gap-3 rounded-[10px] border border-brand-high-border bg-brand-high-bg px-4 py-3 lg:flex-row lg:items-center">
      <p className="flex flex-1 items-center gap-2.5 text-ui text-brand-ink">
        <CircleAlert aria-hidden className="size-4.5 shrink-0 fill-brand-alert text-white" />
        {message}
      </p>
      <span className="flex flex-wrap gap-3">
        <ActionButton tone="primary" onClick={() => void startCheck()}>
          Повторить
        </ActionButton>
        <ActionButton onClick={onCancel}>Выбрать другой файл</ActionButton>
      </span>
    </div>
  )
}
