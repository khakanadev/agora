import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ExternalLink, FileX } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { ImportanceChip, TypeChip } from '@/features/documents/badges'
import { DocumentNotes } from '@/features/documents/document-notes'
import { SummaryStatus } from '@/features/documents/summary-status'
import { SummaryText } from '@/shared/ui/summary-text'
import { useSummary } from '@/features/documents/use-summary'
import { documentQuery } from '@/features/documents/queries'
import type { DocumentDetails } from '@/features/documents/schema'
import { ApiError } from '@/shared/api/http'
import { media } from '@/shared/lib/breakpoints'
import { formatDate } from '@/shared/lib/format'

type SummaryMode = 'short' | 'full'

export function DocumentPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [mode, setMode] = useState<SummaryMode>('full')
  const query = useQuery(documentQuery(id))
  const isDesktop = useMediaQuery(media.desktop)
  const { isError, error, refetch, isRefetching } = query
  const data = query.data

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate('/documents'))

  return (
    <article className="mx-auto w-full max-w-[1366px] px-4 pb-10 lg:px-16">
      <button
        type="button"
        onClick={goBack}
        className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-ui text-brand-muted lg:mt-5 lg:min-h-0 transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Новые документы
      </button>

      <div className="mt-5 flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,720px)_minmax(0,360px)] lg:items-start lg:justify-between lg:gap-x-12">
        <div className="min-w-0">
          {isError ? (
            error instanceof ApiError && error.status === 404 ? (
              <EmptyState
                icon={<Icon icon={FileX} />}
                title="Документ не найден"
                description="Возможно, ссылка устарела. Вернитесь к списку новых документов."
                actions={<Button label="К списку" variant="primary" href="/documents" />}
              />
            ) : (
              <EmptyState
                icon={<Icon icon={FileX} />}
                title="Не удалось открыть документ"
                description="Попробуйте ещё раз — возможно, соединение прервалось."
                actions={<Button label="Повторить" variant="primary" isLoading={isRefetching} onClick={() => refetch()} />}
              />
            )
          ) : !data ? (
            <div aria-busy="true" aria-label="Загрузка документа" className="flex flex-col gap-3">
              <Skeleton height={56} radius={2} />
              <Skeleton height={26} width="50%" radius={1} />
              <Skeleton height={200} radius={2} />
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <h1 tabIndex={-1} data-page-title className="text-base leading-6 font-semibold text-brand-ink outline-none">
                {data.title}
              </h1>
              <p className="text-ui text-brand-muted">{documentMeta(data).join(' · ')}</p>
              {(data.importance || data.type) && (
                <div className="flex max-w-[293px] gap-2.5">
                  {data.importance && <ImportanceChip importance={data.importance} />}
                  {data.type && <TypeChip type={data.type} />}
                </div>
              )}
              <SegmentedControl
                label="Вид пересказа"
                size={isDesktop ? 'sm' : 'lg'}
                value={mode}
                onChange={(value) => setMode(value === 'short' ? 'short' : 'full')}
              >
                <SegmentedControlItem value="short" label="Кратко" />
                <SegmentedControlItem value="full" label="Подробно" />
              </SegmentedControl>
              <DocumentSummary document={data} mode={mode} />
              {data.url && (
                <a
                  href={data.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-brand-primary lg:h-[30px] text-ui-sm font-medium text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-[293px]"
                >
                  <ExternalLink aria-hidden className="size-3.5" />
                  Открыть первоисточник
                </a>
              )}
            </div>
          )}
        </div>
        {!isError && (
          <aside aria-label="Заметки к документу" className="lg:sticky lg:top-4">
            <DocumentNotes documentId={id} />
          </aside>
        )}
      </div>
    </article>
  )
}

function DocumentSummary({ document, mode }: { document: DocumentDetails; mode: SummaryMode }) {
  const summary = useSummary(document)
  if (summary.state !== 'ready') return <SummaryStatus state={summary.state} onRetry={summary.retry} isRetrying={summary.isRetrying} lines={8} />
  if (mode === 'short') return <p className="text-ui text-brand-ink">{document.summary}</p>
  return <SummaryText text={document.fullSummary ?? document.summary ?? ''} />
}

function documentMeta(document: DocumentDetails) {
  const kind = [document.docType, document.number && `№ ${document.number}`].filter(Boolean).join(' ')
  return [document.publishedAt && formatDate(document.publishedAt), kind, document.authority].filter(
    (part): part is string => Boolean(part),
  )
}
