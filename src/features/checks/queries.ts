import { queryOptions } from '@tanstack/react-query'
import { request } from '@/shared/api/http'
import { checkReportSchema } from './schema'

export const checkReportQuery = (id: string) =>
  queryOptions({
    queryKey: ['checks', 'report', id],
    queryFn: ({ signal }) => request(`/api/v1/checks/${encodeURIComponent(id)}`, checkReportSchema, { signal }),
  })
