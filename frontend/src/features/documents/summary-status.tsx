import { Skeleton } from '@astryxdesign/core/Skeleton'
import type { SummaryState } from './use-summary'

type SummaryStatusProps = {
  state: Exclude<SummaryState, 'ready'>
  onRetry: () => void
  isRetrying: boolean
  lines?: number
}

export function SummaryStatus({ state, onRetry, isRetrying, lines = 4 }: SummaryStatusProps) {
  if (state === 'pending' || isRetrying) {
    return (
      <div role="status" aria-live="polite" className="flex flex-col gap-2">
        <p className="text-ui text-brand-muted">Готовим сводку — обычно это занимает до минуты.</p>
        {Array.from({ length: lines }, (_, index) => (
          <Skeleton key={index} index={index} height={10} width={index === lines - 1 ? '60%' : '100%'} radius={2} />
        ))}
      </div>
    )
  }

  return (
    <p role="alert" className="text-ui text-brand-high-text">
      Не удалось подготовить сводку: сервис анализа не ответил.{' '}
      <button type="button" onClick={onRetry} className="min-h-11 font-medium text-brand-accent underline-offset-2 hover:underline lg:min-h-0">
        Повторить
      </button>
    </p>
  )
}
