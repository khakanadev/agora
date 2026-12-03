import { request } from '@/shared/api/http'
import { env } from '@/shared/config/env'
import { mockDocumentDetails, mockDocumentList } from './mocks'
import { documentDetailsSchema, documentListSchema, type DocumentFilters } from './schema'

export const pageSize = 10

export function fetchDocuments(filters: DocumentFilters, signal?: AbortSignal) {
  if (env.VITE_API_MOCKS) return mockDocumentList(filters, pageSize, signal).then((data) => documentListSchema.parse(data))

  const params = new URLSearchParams()
  if (filters.query) params.set('q', filters.query)
  if (filters.importance) params.set('importance', filters.importance)
  if (filters.type) params.set('type', filters.type)
  params.set('page', String(filters.page))
  params.set('page_size', String(pageSize))

  return request(`/documents?${params}`, documentListSchema, { signal })
}

export function fetchDocument(id: string, signal?: AbortSignal) {
  if (env.VITE_API_MOCKS) return mockDocumentDetails(id, signal).then((data) => documentDetailsSchema.parse(data))

  return request(`/documents/${encodeURIComponent(id)}`, documentDetailsSchema, { signal })
}
