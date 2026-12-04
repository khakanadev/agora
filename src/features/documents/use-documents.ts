import { useQuery } from '@tanstack/react-query'
import { request } from '@/shared/api/http'
import { documentPageSchema, type DocumentFilters } from './schema'

export const pageSize = 10

export function useDocuments(filters: DocumentFilters) {
  const query = useQuery({
    queryKey: ['documents', 'list', filters],
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({ limit: String(pageSize), offset: String((filters.page - 1) * pageSize) })
      if (filters.query) params.set('q', filters.query)
      if (filters.importance) params.set('importance', filters.importance)
      if (filters.type) params.set('importance_type', filters.type)
      const data = await request(`/api/v1/documents?${params}`, documentPageSchema, { signal })
      return { items: data.items, total: data.total, page: filters.page, pageSize }
    },
    placeholderData: (previous) => previous,
  })
  return query
}
