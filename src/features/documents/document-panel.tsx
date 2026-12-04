import { useNavigate } from 'react-router'
import { ImportanceChip, TypeChip } from './badges'
import type { DocumentPreview } from './schema'
import { SummaryStatus } from './summary-status'
import { useSummary } from './use-summary'

type DocumentPanelProps = {
  document: DocumentPreview
  hasTitle?: boolean
}

export function DocumentPanel({ document, hasTitle = true }: DocumentPanelProps) {
  const navigate = useNavigate()
  const summary = useSummary(document)

  return (
    <div className="flex flex-col gap-2.5">
      {hasTitle && <h2 className="text-ui leading-[22px] font-semibold text-brand-ink">{document.title}</h2>}
      {(document.importance || document.type) && (
        <div className="flex gap-2.5">
          {document.importance && <ImportanceChip importance={document.importance} />}
          {document.type && <TypeChip type={document.type} />}
        </div>
      )}
      {summary.state === 'ready' ? (
        <p className="line-clamp-10 text-ui-md text-brand-muted">{document.summary}</p>
      ) : (
        <SummaryStatus state={summary.state} onRetry={summary.retry} isRetrying={summary.isRetrying} lines={6} />
      )}
      <button
        type="button"
        onClick={() => navigate(`/documents/${document.id}`)}
        className="h-11 w-full rounded-[4px] bg-brand-primary lg:h-[30px] text-ui-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Открыть
      </button>
    </div>
  )
}
