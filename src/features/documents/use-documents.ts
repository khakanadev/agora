import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { rankImportance } from './importance'
import { allDocumentsQuery, searchDocumentsQuery } from './queries'
import type { DocumentFilters, DocumentList } from './schema'

export const pageSize = 10
const minQueryLength = 2

export function useImportanceRanking() {
  const { data } = useQuery(allDocumentsQuery())
  return useMemo(() => rankImportance(data ?? []), [data])
}

export function useDocuments(filters: DocumentFilters) {
  const all = useQuery(allDocumentsQuery())
  const isSearching = filters.query.length >= minQueryLength
  const search = useQuery({ ...searchDocumentsQuery(filters.query), enabled: isSearching })
  const ranking = useMemo(() => rankImportance(all.data ?? []), [all.data])
  const source = isSearching ? search.data : all.data

  const data = useMemo<DocumentList | undefined>(() => {
    if (!all.data || !source) return undefined
    const matched = source
      .map((document) => ({ ...document, importance: ranking(document) }))
      .filter((document) => !filters.importance || document.importance === filters.importance)
      .filter((document) => !filters.type || document.type === filters.type)
    const start = (filters.page - 1) * pageSize

    return { items: matched.slice(start, start + pageSize), total: matched.length, page: filters.page, pageSize }
  }, [all.data, source, ranking, filters.importance, filters.type, filters.page])

  return {
    data,
    newCount: all.data?.length,
    isPending: all.isPending || (isSearching && search.isPending),
    isError: all.isError || (isSearching && search.isError),
    isRefetching: all.isRefetching || search.isRefetching,
    isPlaceholderData: isSearching && search.isPlaceholderData,
    refetch: () => Promise.all([all.refetch(), isSearching ? search.refetch() : null]),
  }
}
