import { queryOptions } from '@tanstack/react-query'
import { fetchDocument, fetchDocuments } from './api'
import type { DocumentFilters } from './schema'

export const documentsQuery = (filters: DocumentFilters) =>
  queryOptions({
    queryKey: ['documents', 'list', filters],
    queryFn: ({ signal }) => fetchDocuments(filters, signal),
    placeholderData: (previous) => previous,
  })

export const documentQuery = (id: string) =>
  queryOptions({
    queryKey: ['documents', 'details', id],
    queryFn: ({ signal }) => fetchDocument(id, signal),
  })
