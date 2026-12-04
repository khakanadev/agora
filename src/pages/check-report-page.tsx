import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ChevronRight, FileX } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { ActionButton, Panel } from '@/features/checks/analysis-ui'
import { FixDrawer } from '@/features/checks/fix-drawer'
import { SummaryDrawer } from '@/features/checks/summary-drawer'
import { checkReportQuery } from '@/features/checks/queries'
import { ReportSkeleton } from '@/features/checks/report-skeleton'
import { approveCheck, checkWorkflowQuery } from '@/features/checks/history'
import { downloadReportJson, reportIssues, sortedFindings } from '@/features/checks/report-details'
import { reportDocxFile } from '@/features/checks/report-docx'
import { reportTitle, type CheckFinding, type CheckReport } from '@/features/checks/schema'
import { cn } from '@/lib/utils'
import { useDocumentCheck } from '@/features/checks/use-document-check'
import { IssuesList, ReferencesList } from '@/features/checks/report-sections'
import { ApiError } from '@/shared/api/http'
import { plural } from '@/shared/lib/format'
import { canPrint } from '@/shared/platform/platform'
import { useDeliverFile } from '@/shared/platform/use-deliver-file'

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
  const findings = sortedFindings(report)
  const issues = reportIssues(report)
  const deliverFile = useDeliverFile()
  const wordExport = useMutation({
    mutationFn: () => reportDocxFile(report, issues, findingsSummary(findings)),
    onSuccess: ({ blob, fileName }) => deliverFile(blob, fileName),
  })
  const [isFixing, setFixing] = useState(false)
  const [isSummaryOpen, setSummaryOpen] = useState(false)

  return (
    <div className="mt-3 flex flex-col gap-5 lg:mt-6 print:mt-0 print:block">
      <header className="flex flex-col gap-1.5 px-1 print:mb-4">
        <p className="flex min-w-0 items-baseline gap-2 text-ui">
          <span className="font-semibold text-brand-primary">Итог анализа</span>
          <span className="truncate text-brand-muted" title={fileName}>
            {fileName}
          </span>
        </p>
        <h1 id="report-title" tabIndex={-1} data-page-title className="max-w-4xl text-lg leading-7 font-semibold tracking-[-0.01em] text-balance text-brand-ink outline-none">
          {reportTitle(report)}
        </h1>
        <p className="text-ui-md text-brand-nav-idle">{findingsSummary(findings)}</p>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start print:block">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel aria-labelledby="report-findings-title" className="pt-3 pb-4 print:mb-4">
            <h2 id="report-findings-title" className="text-ui font-semibold text-brand-ink">
              Ошибки и как их исправить
            </h2>
            <IssuesList issues={issues} />
          </Panel>

        </div>

        <aside aria-label="Действия и акты" className="max-lg:contents lg:sticky lg:top-4 lg:flex lg:flex-col lg:gap-5">
          <Panel aria-label="Действия" className="flex flex-col gap-1 pt-4 pb-2 max-lg:order-first print:hidden">
            {findings.length > 0 && (
              <ActionButton tone="primary" onClick={() => setFixing(true)} className="mb-2 w-full">
                Исправить ошибки
              </ActionButton>
            )}
            <button type="button" onClick={() => setSummaryOpen(true)} className={linkClass}>
              Посмотреть краткую сводку
              <ChevronRight aria-hidden className="size-4 text-brand-muted" />
            </button>
            <button
              type="button"
              disabled={approval.isPending || workflow.isPending || workflow.isError || !workflow.data?.item || approved}
              onClick={() => approval.mutate()}
              className={cn(linkClass, approved && 'text-brand-low-text disabled:opacity-100')}
            >
              {approved ? 'Подтверждено' : approval.isPending ? 'Подтверждаем…' : 'Подтвердить проверку'}
              {approved ? <Check aria-hidden className="size-4" /> : <ChevronRight aria-hidden className="size-4 text-brand-muted" />}
            </button>
            {canPrint && (
              <button type="button" onClick={() => window.print()} className={linkClass}>
                Сохранить в PDF
                <ChevronRight aria-hidden className="size-4 text-brand-muted" />
              </button>
            )}
            <button type="button" disabled={wordExport.isPending} onClick={() => wordExport.mutate()} className={linkClass}>
              {wordExport.isPending ? 'Готовим Word…' : 'Сохранить в Word'}
              <ChevronRight aria-hidden className="size-4 text-brand-muted" />
            </button>
            <button type="button" onClick={() => downloadReportJson(report)} className={linkClass}>
              Скачать JSON
              <ChevronRight aria-hidden className="size-4 text-brand-muted" />
            </button>
            <button type="button" onClick={() => navigate('/check')} className={linkClass}>
              Проверить другой файл
              <ChevronRight aria-hidden className="size-4 text-brand-muted" />
            </button>
            {wordExport.isError && <p role="alert" className="pb-2 text-ui-sm text-brand-high-text">Не удалось собрать Word. Попробуйте ещё раз.</p>}
            {(workflow.isError || approval.isError) && (
              <p role="alert" className="pb-2 text-ui-sm text-brand-high-text">
                {workflow.isError ? 'Не удалось загрузить статус подтверждения.' : 'Не удалось подтвердить. Попробуйте ещё раз.'}
              </p>
            )}
          </Panel>

          <Panel aria-labelledby="report-references-title" className="pt-3 pb-1 max-lg:order-last print:mb-4">
            <h2 id="report-references-title" className="text-ui font-semibold text-brand-ink">
              Упомянутые акты{report.references.length > 0 ? ` · ${report.references.length}` : ''}
            </h2>
            <ReferencesList report={report} />
          </Panel>
        </aside>
      </div>

      <SummaryDrawer report={report} isOpen={isSummaryOpen} onClose={() => setSummaryOpen(false)} />
      <FixDrawer reviewId={report.review_id} findingIds={findings.map((finding) => finding.id)} isOpen={isFixing} onClose={() => setFixing(false)} />
    </div>
  )
}

const linkClass =
  'flex min-h-11 items-center justify-between gap-2 rounded-[6px] px-1 text-left text-ui text-brand-ink transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 lg:min-h-9'

const severityWords = {
  critical: { one: 'критичная', few: 'критичные', many: 'критичных' },
  major: { one: 'существенная', few: 'существенные', many: 'существенных' },
} as const

function findingsSummary(findings: CheckFinding[]) {
  if (findings.length === 0) return 'Ошибок не найдено — документ можно отправлять на согласование.'
  const parts = (['critical', 'major'] as const).flatMap((severity) => {
    const count = findings.filter((finding) => finding.severity === severity).length
    return count > 0 ? [`${count} ${plural(count, severityWords[severity])}`] : []
  })
  const head = `Найдено ${findings.length} ${plural(findings.length, { one: 'ошибка', few: 'ошибки', many: 'ошибок' })}`
  return `${head}: ${parts.join(', ')}.`
}
