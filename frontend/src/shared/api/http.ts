import type { z } from 'zod'
import { env } from '@/shared/config/env'

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(`Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & { body?: unknown }

export async function request<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  { body, headers, ...init }: RequestOptions = {},
): Promise<z.infer<Schema>> {
  const response = await fetch(new URL(path, env.VITE_API_URL ?? window.location.origin), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(body === undefined || body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
  })

  const payload: unknown = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status, payload)

  return schema.parse(payload)
}
