import { useQuery } from '@tanstack/react-query'
import { CloudOff, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { backendReadyQuery } from '@/shared/api/backend-status'

export function BackendStatusBanner() {
  const { isError, refetch, isFetching } = useQuery(backendReadyQuery())
  if (!isError) return null

  return (
    <div role="alert" className="mx-auto w-full max-w-[1366px] px-4 pt-2 lg:px-16">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[10px] border border-brand-high-border bg-brand-high-bg px-4 py-2.5 text-ui text-brand-ink">
        <CloudOff aria-hidden className="size-4 shrink-0 text-brand-high-text" />
        <p className="min-w-0 flex-1 text-ui">Нет связи с сервером. Данные могут быть устаревшими, проверка и генерация не сработают.</p>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex h-11 items-center gap-1.5 rounded-md px-2 font-medium text-brand-accent hover:bg-white focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-wait lg:h-8"
        >
          <RefreshCw aria-hidden className={cn('size-3.5', isFetching && 'motion-safe:animate-spin')} />
          Проверить снова
        </button>
      </div>
    </div>
  )
}
