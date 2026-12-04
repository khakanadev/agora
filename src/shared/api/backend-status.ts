import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { request } from './http'

export const backendReadyQuery = () =>
  queryOptions({
    queryKey: ['backend', 'ready'],
    queryFn: ({ signal }) => request('/ready', z.object({ status: z.literal('ready') }), { signal }),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    retry: 1,
  })
