import { useNavigate } from 'react-router'
import { FileDropzone } from '@/features/checks/file-dropzone'
import { RecentChecksList } from '@/features/checks/recent-checks-list'
import { useDocumentCheck } from '@/features/checks/use-document-check'

export function CheckPage() {
  const navigate = useNavigate()
  const { state, start, reset } = useDocumentCheck()
  const reportId = state.status === 'done' ? state.report.review_id : null

  return (
    <div className="mx-auto w-full max-w-[1366px] px-4 pb-10 lg:px-16">
      <h1 className="sr-only" tabIndex={-1} data-page-title>
        Проверить документ
      </h1>

      <div className="mx-auto mt-3 flex max-w-[817px] flex-col gap-5 lg:mt-5">
        <FileDropzone state={state} onSelect={start} onReset={reset} />

        <button
          type="button"
          disabled={!reportId}
          onClick={() => reportId && navigate(`/check/${reportId}`)}
          className="mx-auto h-12 w-full max-w-[400px] rounded-[4px] bg-brand-primary pt-1 text-ui font-semibold text-white transition-colors hover:bg-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-brand-primary"
        >
          {state.status === 'running' ? 'Проверяем документ…' : 'Продолжить'}
        </button>

        <RecentChecksList />
      </div>
    </div>
  )
}
