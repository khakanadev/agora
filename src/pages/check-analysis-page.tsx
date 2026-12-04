import { useEffect } from 'react'
import { CircleAlert } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router'
import { analysisProgress, type AnalysisProgress } from '@/features/checks/analysis-progress'
import { ActionButton, ProgressBar } from '@/features/checks/analysis-ui'
import { ReportSkeleton } from '@/features/checks/report-skeleton'
import { cancelCheck, startCheck, useDocumentCheck, type CheckState } from '@/features/checks/use-document-check'
import { cn } from '@/lib/utils'
import { formatBytes } from '@/shared/lib/format-bytes'

const doneRedirectDelay = 600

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

      <div aria-busy={!isStopped && !report} className={cn(isStopped && 'opacity-60')}>
        <ReportSkeleton
          file={
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex min-w-0 flex-1 items-baseline gap-2 text-ui">
                <span className="font-semibold text-brand-primary">Итог анализа</span>
                <span className="truncate text-brand-muted" title={state.file.name}>
                  {state.file.name} · {formatBytes(state.file.size)}
                </span>
              </span>
              {!report && (
                <ActionButton tone="cancel" onClick={cancel} className="shrink-0 px-3">
                  Отмена
                </ActionButton>
              )}
            </span>
          }
        />
      </div>

      <div className="sticky bottom-(--bottom-nav-height) z-10 -mx-4 mt-5 bg-white/95 px-4 pt-3 pb-4 backdrop-blur-sm lg:-mx-16 lg:px-16">
        {state.status === 'error' ? <ErrorRow message={state.message} onCancel={cancel} /> : <OverallProgress progress={progress} />}
      </div>
    </div>
  )
}

function OverallProgress({ progress }: { progress: AnalysisProgress | null }) {
  const value = overallValue(progress)

  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-baseline justify-between gap-4 text-ui text-brand-ink">
        <span aria-live="polite" className="min-w-0 truncate">
          {stageMessage(progress)}
        </span>
        <span className="shrink-0 tabular-nums" aria-hidden>
          {value === null ? '…' : `${value}%`}
        </span>
      </p>
      <ProgressBar label="Ход проверки" value={value} isActive className="h-2.5" />
    </div>
  )
}

function stageMessage(progress: AnalysisProgress | null) {
  if (!progress) return 'Подключаемся к серверу…'
  if (progress.mode === 'done') return 'Проверка завершена'
  return `${progress.message}…`
}

function overallValue(progress: AnalysisProgress | null) {
  if (!progress || progress.mode === 'upload') return 0
  if (progress.mode === 'done') return 100
  if (progress.mode === 'waiting') return null
  return Math.round(progress.percent)
}

function ErrorRow({ message, onCancel }: { message: string; onCancel: () => void }) {
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-[10px] border border-brand-high-border bg-brand-high-bg px-4 py-3 lg:flex-row lg:items-center">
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
