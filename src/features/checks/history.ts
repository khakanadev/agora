import { z } from 'zod'
import { queryOptions } from '@tanstack/react-query'
import { request } from '@/shared/api/http'
import { checkStatusSchema } from './schema'

export const reviewItemSchema = z.object({
  review_id: z.string(),
  created_at: z.string(),
  status: checkStatusSchema,
  score: z.number().min(0).max(100),
  title: z.string().nullish(),
  source_file: z.string().nullish(),
  approval_status: z.enum(['pending', 'approved', 'rejected']),
  approved_by: z.string().nullish(),
})

const historyPageSchema = z.object({
  items: z.array(reviewItemSchema),
  total: z.number().int(),
  retention_days: z.number().int(),
})

const fetchHistoryPage = (offset: number, signal?: AbortSignal) =>
  request(`/api/v1/checks?limit=100&offset=${offset}`, historyPageSchema, { signal })

export const checksHistoryQuery = () => queryOptions({
  queryKey: ['checks', 'history'],
  queryFn: ({ signal }) => fetchHistoryPage(0, signal),
})

export const checkWorkflowQuery = (id: string) => queryOptions({
  queryKey: ['checks', 'workflow', id],
  queryFn: async ({ signal }) => {
    let offset = 0
    while (true) {
      const page = await fetchHistoryPage(offset, signal)
      const item = page.items.find((review) => review.review_id === id)
      if (item) return { item, retentionDays: page.retention_days }
      offset += page.items.length
      if (page.items.length === 0 || offset >= page.total) return { item: null, retentionDays: page.retention_days }
    }
  },
})

export function approveCheck(id: string) {
  return request(`/api/v1/checks/${encodeURIComponent(id)}/approval`, reviewItemSchema, {
    method: 'PATCH', body: { status: 'approved' },
  })
}
