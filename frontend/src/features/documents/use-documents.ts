import { useQuery } from '@tanstack/react-query'
import { request } from '@/shared/api/http'
import { searchDocuments } from './api'
import { documentPageSchema, type DocumentFilters, type DocumentPreview } from './schema'

export const pageSize = 10

const fieldMatchesLimit = 200

function filterParams({ importance, type }: DocumentFilters) {
  const params = new URLSearchParams()
  if (importance) params.set('importance', importance)
  if (type) params.set('importance_type', type)
  return params
}

async function fetchPage(filters: DocumentFilters, signal: AbortSignal) {
  const params = filterParams(filters)
  params.set('limit', String(pageSize))
  params.set('offset', String((filters.page - 1) * pageSize))
  const data = await request(`/api/v1/documents?${params}`, documentPageSchema, { signal })
  return { items: data.items, total: data.total }
}

async function fetchMatches(filters: DocumentFilters, query: string, signal: AbortSignal) {
  const params = filterParams(filters)
  params.set('q', query)
  params.set('limit', String(fieldMatchesLimit))
  const [byFields, byText] = await Promise.all([
    request(`/api/v1/documents?${params}`, documentPageSchema, { signal }),
    query.length >= 2 ? searchDocuments(query, signal) : Promise.resolve([]),
  ])
  const found = new Set(byFields.items.map((document) => document.id))
  const fitsFilters = (document: DocumentPreview) =>
    (!filters.importance || document.importance === filters.importance) && (!filters.type || document.type === filters.type)
  const items = [...byFields.items, ...byText.filter((document) => !found.has(document.id) && fitsFilters(document))]
  return { items, total: items.length }
}

export function useDocuments(filters: DocumentFilters) {
  const query = filters.query.trim()
  return useQuery({
    queryKey: query ? ['documents', 'search', query, filters.importance, filters.type] : ['documents', 'list', filters],
    queryFn: ({ signal }) => (query ? fetchMatches(filters, query, signal) : fetchPage(filters, signal)),
    select: (data) => ({
      items: query ? data.items.slice((filters.page - 1) * pageSize, filters.page * pageSize) : data.items,
      total: data.total,
      page: filters.page,
      pageSize,
    }),
    placeholderData: (previous) => previous,
  })
}
