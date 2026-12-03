import { queryOptions } from '@tanstack/react-query'
import { fetchAllDocuments, fetchDocument, searchDocuments } from './api'

export const allDocumentsQuery = () =>
  queryOptions({
    queryKey: ['documents', 'all'],
    queryFn: ({ signal }) => fetchAllDocuments(signal),
  })

export const searchDocumentsQuery = (query: string) =>
  queryOptions({
    queryKey: ['documents', 'search', query],
    queryFn: ({ signal }) => searchDocuments(query, signal),
    placeholderData: (previous) => previous,
  })

export const documentQuery = (id: string) =>
  queryOptions({
    queryKey: ['documents', 'details', id],
    queryFn: ({ signal }) => fetchDocument(id, signal),
  })
