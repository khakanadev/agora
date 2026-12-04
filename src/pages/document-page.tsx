import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ExternalLink, FileX, RefreshCw } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { DocumentTextEditor } from '@/features/documents/document-text-editor'
import { ImportanceChip, TypeChip } from '@/features/documents/badges'
import { useAnalyzeDocument } from '@/features/documents/mutations'
import { documentQuery } from '@/features/documents/queries'
import type { DocumentDetails } from '@/features/documents/schema'
import { cn } from '@/lib/utils'
import { ApiError } from '@/shared/api/http'
import { formatDate } from '@/shared/lib/format'

type SummaryMode = 'short' | 'full'

export function DocumentPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [mode, setMode] = useState<SummaryMode>('full')
  const query = useQuery(documentQuery(id))
  const { isError, error, refetch, isRefetching } = query
  const analyze = useAnalyzeDocument(id)
  const data = query.data

  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate('/'))

  return (
    <article className="mx-auto w-full max-w-[1366px] px-4 pb-10 lg:px-16">
      <button
        type="button"
        onClick={goBack}
        className="mt-3 inline-flex items-center gap-1.5 rounded-sm text-ui text-brand-muted transition-colors hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring lg:mt-5"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Новые документы
      </button>

      <div className="mt-5 max-w-[720px]">
        {isError ? (
          error instanceof ApiError && error.status === 404 ? (
            <EmptyState
              icon={<Icon icon={FileX} />}
              title="Документ не найден"
              description="Возможно, ссылка устарела. Вернитесь к списку новых документов."
              actions={<Button label="К списку" variant="primary" href="/" />}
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
            <h1 tabIndex={-1} data-page-title className="text-base leading-6 font-semibold text-black outline-none">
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
              size="sm"
              value={mode}
              onChange={(value) => setMode(value === 'short' ? 'short' : 'full')}
            >
              <SegmentedControlItem value="short" label="Кратко" />
              <SegmentedControlItem value="full" label="Подробно" />
            </SegmentedControl>
            <p className="text-ui whitespace-pre-line text-black">
              {(mode === 'short' ? data.summary : data.fullSummary) ?? 'Сводки пока нет — сформируйте её по тексту документа.'}
            </p>
            <button
              type="button"
              onClick={() => analyze.mutate()}
              disabled={analyze.isPending}
              className="inline-flex w-fit items-center gap-1.5 rounded-sm text-ui text-brand-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-70"
            >
              <RefreshCw aria-hidden className={cn('size-3.5', analyze.isPending && 'motion-safe:animate-spin')} />
              {analyze.isPending ? 'Пересчитываем…' : data.summary ? 'Пересчитать сводку' : 'Сформировать сводку'}
            </button>
            <DocumentTextEditor key={data.id} document={data} />
            {data.url && (
              <a
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[30px] w-full items-center justify-center gap-2 rounded-[4px] bg-brand-primary text-ui-sm font-medium text-white transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-[293px]"
              >
                <ExternalLink aria-hidden className="size-3.5" />
                Открыть первоисточник
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

function documentMeta(document: DocumentDetails) {
  const kind = [document.docType, document.number && `№ ${document.number}`].filter(Boolean).join(' ')
  return [document.publishedAt && formatDate(document.publishedAt), kind, document.authority].filter(
    (part): part is string => Boolean(part),
  )
}
