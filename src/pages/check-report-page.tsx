import type { ReactNode } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { Tooltip } from '@astryxdesign/core/Tooltip'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, FileX } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { ActionButton, Panel, StatusMark } from '@/features/checks/analysis-ui'
import { checkLevels, checkStatusLabel } from '@/features/checks/levels'
import { PdfFileIcon } from '@/features/checks/pdf-file-icon'
import { checkReportQuery } from '@/features/checks/queries'
import { approveCheck, checkWorkflowQuery } from '@/features/checks/history'
import { documentTypeChip, downloadReportJson, draftSearchParams, findingPage, requisites, sortedFindings } from '@/features/checks/report-details'
import { reportTitle, type CheckReport } from '@/features/checks/schema'
import { useDocumentCheck } from '@/features/checks/use-document-check'
import { RecommendationsList, ReferencesList, ScoreSummary } from '@/features/checks/report-sections'
import { cn } from '@/lib/utils'
import { ApiError } from '@/shared/api/http'
import { formatBytes } from '@/shared/lib/format-bytes'

const notSupported = {
  edit: 'Редактирование текста пока не поддерживается сервером проверки',
  retention: 'Сервер не определяет архивный срок хранения документа. Срок хранения отчёта в системе указан отдельно.',
}

export function CheckReportPage() {
  const { id = '' } = useParams()
  const remote = useQuery(checkReportQuery(id))
  const report = remote.data
  const isMissing = remote.error instanceof ApiError && (remote.error.status === 404 || remote.error.status === 422)

  return (
    <article data-print-report className="mx-auto w-full max-w-[1366px] px-4 pb-10 lg:px-16 print:max-w-none print:p-0">
      {report ? (
        <ReportView report={report} />
      ) : remote.isError ? (
        <div className="mt-10">
          <h1 tabIndex={-1} data-page-title className="sr-only">
            Итог анализа
          </h1>
          <EmptyState
            icon={<Icon icon={FileX} />}
            title={isMissing ? 'Отчёт не найден' : 'Не удалось открыть отчёт'}
            description={
              isMissing
                ? 'Отчёт удалён или истёк срок его хранения. Проверьте документ ещё раз.'
                : 'Попробуйте ещё раз — возможно, соединение прервалось.'
            }
            actions={
              isMissing ? (
                <Button label="Проверить документ" variant="primary" href="/check" />
              ) : (
                <Button label="Повторить" variant="primary" isLoading={remote.isRefetching} onClick={() => remote.refetch()} />
              )
            }
          />
        </div>
      ) : (
        <ReportSkeleton />
      )}
    </article>
  )
}

function ReportSkeleton() {
  return (
    <div aria-busy="true" aria-label="Загрузка отчёта" className="mt-3 grid gap-5 lg:mt-6 lg:grid-cols-[295px_1fr]">
      <Skeleton height={395} radius={3} />
      <Skeleton height={395} radius={3} />
      <span className="lg:col-span-2">
        <Skeleton height={187} radius={3} />
      </span>
    </div>
  )
}

function ReportView({ report }: { report: CheckReport }) {
  const navigate = useNavigate()
  const client = useQueryClient()
  const workflow = useQuery(checkWorkflowQuery(report.review_id))
  const approval = useMutation({
    mutationFn: () => approveCheck(report.review_id),
    onSuccess: () => client.invalidateQueries({ queryKey: ['checks'] }),
  })
  const approved = approval.data?.approval_status === 'approved' || workflow.data?.item?.approval_status === 'approved'
  const active = useDocumentCheck()
  const file = active.status === 'done' && active.report.review_id === report.review_id ? active.file : null
  const fileName = file?.name ?? report.document.metadata.source_file ?? 'Документ.pdf'
  const level = checkLevels[report.status]
  const findings = sortedFindings(report)
  const limitations = report.coverage?.limitations ?? []

  return (
    <div className="mt-3 grid gap-5 lg:mt-6 lg:grid-cols-[295px_1fr] print:mt-0 print:block">
      <Panel aria-label="Документ" className="flex flex-col pt-3.5 pb-7 lg:min-h-98.75 lg:pr-3.75 print:mb-4">
        <div className="flex items-start gap-3.5">
          <PdfFileIcon />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-brand-ink" title={fileName}>
              {fileName}
            </p>
            <p className="mt-1 text-ui text-brand-nav-idle">{file ? formatBytes(file.size) : 'PDF'}</p>
          </div>
        </div>

        <p className="mt-3.75 flex items-center gap-4 text-ui font-medium text-brand-ink">
          <StatusMark kind="found" />
          Проверено
        </p>

        <ul aria-label="Метки" className="mt-3.75 grid grid-cols-2 gap-2.5">
          <li className={cn('flex h-6.5 items-center justify-center rounded-[4px] border px-2 text-center text-ui-sm font-medium text-brand-ink', level.chip)}>
            {level.importance}
          </li>
          <li className="flex h-6.5 items-center justify-center rounded-[4px] border border-brand-type-border bg-brand-type-bg px-2 text-center text-ui-sm font-medium text-brand-ink">
            {documentTypeChip(report)}
          </li>
        </ul>

        <dl className="mt-3.75 flex flex-col gap-3.5 text-ui text-brand-ink">
          {requisites(report).map((row) => (
            <div key={row.label}>
              <dt className="inline">{row.label}: </dt>
              <dd className={cn('inline', !row.isFound && 'text-brand-muted')}>{row.value}</dd>
            </div>
          ))}
        </dl>

        <ScoreSummary report={report} />

        <RetentionField />
        {workflow.data && <p className="mt-3 text-ui text-brand-muted">Хранение отчётов в системе: {workflow.data.retentionDays > 0 ? `${workflow.data.retentionDays} дней` : 'без автоматического удаления'}.</p>}
      </Panel>

      <Panel aria-labelledby="report-summary-title" className="flex flex-col pt-2.5 pb-4 lg:min-h-98.75 print:mb-4">
        <h1 id="report-summary-title" tabIndex={-1} data-page-title className="text-ui font-semibold text-brand-ink outline-none">
          Итог анализа, краткое описание
        </h1>
        <p className="sr-only">{reportTitle(report)}</p>

        <p className="mt-5 text-ui font-medium text-brand-ink">Найденные ошибки: {findings.length}</p>
        {findings.length === 0 ? (
          <p className="mt-3.5 text-ui text-brand-ink">Ошибки не обнаружены — документ можно отправлять на согласование.</p>
        ) : (
          <ul className="mt-3.5 flex flex-col gap-2.5 text-ui text-brand-ink">
            {findings.map((finding) => {
              const page = findingPage(finding)
              return (
                <li key={finding.id}>
                  {page ? `Страница ${page}. ` : ''}
                  {finding.title}.{finding.recommendation ? ` ${finding.recommendation}` : ''}
                </li>
              )
            })}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap gap-3 pt-8 lg:gap-5 print:hidden">
          <UnsupportedAction reason={notSupported.edit}>Редактировать текст</UnsupportedAction>
          <ActionButton onClick={() => window.print()}>Сохранить в PDF</ActionButton>
          <ActionButton onClick={() => void downloadReportJson(report)}>Скачать JSON</ActionButton>
          <ActionButton tone="primary" disabled={approval.isPending || workflow.isPending || workflow.isError || !workflow.data?.item || approved} onClick={() => approval.mutate()} className="w-full sm:ml-auto sm:w-43.5">
            {approved ? 'Подтверждено' : approval.isPending ? 'Подтверждаем…' : workflow.isPending ? 'Загрузка статуса…' : 'Подтвердить'}
          </ActionButton>
          {workflow.isError && (
            <p role="alert" className="text-ui text-brand-high-text">
              Не удалось загрузить статус подтверждения. <button type="button" className="min-h-11 underline" onClick={() => void workflow.refetch()}>Повторить</button>
            </p>
          )}
          {approval.isError && <p role="alert" className="text-ui text-brand-high-text">Не удалось подтвердить. Попробуйте ещё раз.</p>}
        </div>
      </Panel>

      <Panel aria-labelledby="report-recommendations-title" className="pt-2.5 pb-1 lg:col-span-2 print:mb-4">
        <h2 id="report-recommendations-title" className="text-ui font-semibold text-brand-ink">
          Рекомендации{report.recommendations.length > 0 ? ` · ${report.recommendations.length}` : ''}
        </h2>
        <RecommendationsList report={report} />
      </Panel>

      <Panel aria-labelledby="report-references-title" className="pt-2.5 pb-1 lg:col-span-2 print:mb-4">
        <h2 id="report-references-title" className="text-ui font-semibold text-brand-ink">
          Упомянутые акты{report.references.length > 0 ? ` · ${report.references.length}` : ''}
        </h2>
        <p className="mt-1 text-ui-sm text-brand-muted">Статус и официальные публикации — по данным publication.pravo.gov.ru</p>
        <ReferencesList report={report} />
      </Panel>

      <Panel aria-labelledby="report-extra-title" className="flex flex-col pt-2.5 pb-4 lg:col-span-2 lg:min-h-46.75">
        <h2 id="report-extra-title" className="text-ui font-semibold text-brand-ink">
          Дополнительная информация
        </h2>
        <p className="mt-5 text-ui text-brand-ink">
          {checkStatusLabel[report.status]} — оценка {report.scores.overall} из 100.
          {limitations.map((item) => ` ${sentence(item)}`).join('')}
        </p>
        <div className="mt-auto flex flex-wrap gap-3 pt-8 lg:gap-5 print:hidden">
          <ActionButton onClick={() => navigate(`/draft?${draftSearchParams(report)}`)}>Сформировать черновик</ActionButton>
          <ActionButton onClick={() => navigate('/check')}>Проверить другой файл</ActionButton>
        </div>
      </Panel>
    </div>
  )
}

function sentence(text: string) {
  const trimmed = text.trim()
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

type UnsupportedActionProps = {
  reason: string
  tone?: 'soft' | 'primary'
  className?: string
  children: ReactNode
}

function UnsupportedAction({ reason, tone, className, children }: UnsupportedActionProps) {
  return (
    <Tooltip content={reason}>
      <ActionButton tone={tone} aria-disabled="true" className={className}>
        {children}
      </ActionButton>
    </Tooltip>
  )
}

function RetentionField() {
  return (
    <div className="mt-auto pt-10">
      <p aria-hidden className="text-ui text-brand-ink">
        Срок хранения:
      </p>
      <Tooltip content={notSupported.retention}>
        <button
          type="button"
          aria-label="Срок хранения: нет рекомендации"
          aria-disabled="true"
          className="mt-2.5 flex h-11 w-full cursor-not-allowed items-center justify-between rounded-[4px] border border-brand-progress bg-brand-progress-track px-3 text-left text-sm font-semibold text-brand-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:h-7.75"
        >
          Нет рекомендации
          <ChevronDown aria-hidden className="size-4 text-brand-ink" />
        </button>
      </Tooltip>
    </div>
  )
}
