import { useEffect } from 'react'
import { useAnalyzeDocument } from './mutations'

const requested = new Set<string>()

export type SummaryState = 'ready' | 'pending' | 'failed'

export function useSummary(document: { id: string; isSummaryReady: boolean }) {
  const analyze = useAnalyzeDocument(document.id)
  const { mutate } = analyze

  useEffect(() => {
    if (document.isSummaryReady || requested.has(document.id)) return
    requested.add(document.id)
    mutate()
  }, [document.id, document.isSummaryReady, mutate])

  const state: SummaryState = document.isSummaryReady
    ? 'ready'
    : analyze.isPending || !requested.has(document.id)
      ? 'pending'
      : 'failed'

  return { state, retry: () => mutate(), isRetrying: analyze.isPending }
}
