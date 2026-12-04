import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Download, FileX } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { CheckRing } from '@/features/checks/check-ring'
import { checkStatusLabel, severityChip, severityLabel } from '@/features/checks/levels'
import { checkReportQuery } from '@/features/checks/queries'
import { useRecentCheck } from '@/features/checks/recent-checks'
import { reportTitle, type CheckReport, type FindingSeverity } from '@/features/checks/schema'
import { cn } from '@/lib/utils'
import { ApiError } from '@/shared/api/http'

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const severities: FindingSeverity[] = ['critical', 'major', 'minor', 'info']

function downloadReport(report: CheckReport) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `review-${report.review_id}.json`
  link.click()
  URL.revokeObjectURL(url)
}

export function CheckReportPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const local = useRecentCheck(id)
  const remote = useQuery({ ...checkReportQuery(id), enabled: !local })
  const report = local ?? remote.data
  const isMissing = remote.error instanceof ApiError && (remote.error.status === 404 || remote.error.status === 422)

  return (
    <article className="mx-auto w-full max-w-[1366px] px-4 pb-10 lg:px-16">
      <div className="mx-auto max-w-[817px]">
        <button
          type="button"
          onClick={() => navigate('/check')}
          className="mt-3 inline-flex items-center gap-1.5 rounded-sm text-ui text-brand-muted transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:mt-5"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Проверить документ
        </button>

        <div className="mt-5">
          {report ? (
            <ReportView report={report} />
          ) : remote.isError ? (
            <EmptyState
              icon={<Icon icon={FileX} />}
              title={isMissing ? 'Отчёт не найден' : 'Не удалось открыть отчёт'}
              description={
                isMissing
                  ? 'Сервер хранит отчёты до перезапуска. Проверьте документ ещё раз.'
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
          ) : (
            <div aria-busy="true" aria-label="Загрузка отчёта" className="flex flex-col gap-3">
              <Skeleton height={96} radius={3} />
              <Skeleton height={62} radius={3} />
              <Skeleton height={62} radius={3} />
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

function ReportView({ report }: { report: CheckReport }) {
  return (
    <div className="flex flex-col gap-5">
      <header className="flex items-center gap-5 rounded-[10px] border border-brand-panel-border bg-brand-panel-bg p-4">
        <CheckRing status={report.status} score={report.scores.overall} size="lg" />
        <div className="min-w-0 flex-1">
          <h1 tabIndex={-1} data-page-title className="text-base leading-6 font-semibold text-brand-ink outline-none">
            {reportTitle(report)}
          </h1>
          <p className="mt-1 text-ui text-brand-nav-idle">
            {checkStatusLabel[report.status]} · оценка {report.scores.overall} из 100
          </p>
          <p className="text-ui text-brand-muted">
            {[report.document.metadata.source_file, dateFormatter.format(new Date(report.created_at))].filter(Boolean).join(' · ')}
          </p>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        {severities.map((severity) => (
          <span
            key={severity}
            className={cn('inline-flex h-[26px] items-center gap-1.5 rounded-[4px] border bg-white px-2.5 text-ui-sm text-brand-ink', severityChip[severity])}
          >
            {severityLabel[severity]}
            <b className="font-semibold">{report.counts[severity]}</b>
          </span>
        ))}
        <button
          type="button"
          onClick={() => downloadReport(report)}
          className="ml-auto inline-flex h-[26px] items-center gap-1.5 rounded-[4px] px-2.5 text-ui-sm font-semibold text-brand-accent transition-colors hover:bg-brand-row-selected-bg focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Download aria-hidden className="size-3.5" />
          Скачать отчёт
        </button>
      </div>

      {report.summary && <p className="text-ui-md text-brand-nav-idle">{report.summary}</p>}

      <section aria-labelledby="findings-title">
        <h2 id="findings-title" className="text-ui font-semibold text-brand-ink">
          Замечания
        </h2>
        {report.findings.length === 0 ? (
          <p className="mt-2 text-ui text-brand-muted">Замечаний нет — документ можно отправлять на согласование.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {report.findings.map((finding) => (
              <li key={finding.id} className="rounded-[10px] border border-brand-row-border bg-brand-row-bg px-4 py-3">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-ui font-medium text-brand-ink">{finding.title}</p>
                  <span className={cn('inline-flex h-[17px] shrink-0 items-center rounded-[3px] border bg-white px-[5px] text-ui-sm text-brand-muted', severityChip[finding.severity])}>
                    {severityLabel[finding.severity]}
                  </span>
                </div>
                {finding.explanation && <p className="mt-1 text-ui text-brand-nav-idle">{finding.explanation}</p>}
                {finding.evidence[0] && (
                  <blockquote className="mt-2 border-l-2 border-brand-row-border pl-3 text-ui text-brand-muted">
                    «{finding.evidence[0].quote}»{finding.evidence[0].page_from ? ` — стр. ${finding.evidence[0].page_from}` : ''}
                  </blockquote>
                )}
                {finding.recommendation && (
                  <p className="mt-2 text-ui text-brand-ink">
                    <span className="font-semibold">Что сделать: </span>
                    {finding.recommendation}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
