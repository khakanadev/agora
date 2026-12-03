import { useNavigate } from 'react-router'
import { ImportanceChip, TypeChip } from './badges'
import type { DocumentPreview } from './schema'

type DocumentPanelProps = {
  document: DocumentPreview
  hasTitle?: boolean
}

export function DocumentPanel({ document, hasTitle = true }: DocumentPanelProps) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-2.5">
      {hasTitle && <h2 className="text-ui leading-[22px] font-semibold text-black">{document.title}</h2>}
      {(document.importance || document.type) && (
        <div className="flex gap-2.5">
          {document.importance && <ImportanceChip importance={document.importance} />}
          {document.type && <TypeChip type={document.type} />}
        </div>
      )}
      <p className="line-clamp-10 text-ui-md text-brand-muted">{document.summary ?? 'Сводка ещё готовится — откройте документ, чтобы прочитать текст.'}</p>
      <button
        type="button"
        onClick={() => navigate(`/documents/${document.id}`)}
        className="h-[30px] w-full rounded-[4px] bg-brand-primary text-ui-sm font-semibold text-white transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Открыть
      </button>
    </div>
  )
}
