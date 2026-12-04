import { z } from 'zod'
import { request } from '@/shared/api/http'
import { env } from '@/shared/config/env'

const fixItemSchema = z.object({
  id: z.string(),
  finding_id: z.string().nullish(),
  recommendation_id: z.string().nullish(),
  title: z.string(),
  target: z.string().nullish(),
  original: z.string().nullish(),
  suggested: z.string().nullish(),
  explanation: z.string().nullish(),
  requires_legal_review: z.boolean().default(false),
})

const fixPlanSchema = z.object({
  review_id: z.string(),
  summary: z.string().default(''),
  items: z.array(fixItemSchema).default([]),
})

export type FixItem = z.infer<typeof fixItemSchema>
export type FixPlan = z.infer<typeof fixPlanSchema>

export function requestFixPlan(reviewId: string) {
  return request(`/api/v1/checks/${encodeURIComponent(reviewId)}/fix`, fixPlanSchema, { method: 'POST', body: {} })
}

export class FixApplyError extends Error {}

function errorText(payload: unknown) {
  if (!payload || typeof payload !== 'object') return null
  if ('message' in payload && typeof payload.message === 'string') return payload.message
  if ('detail' in payload && typeof payload.detail === 'string') return payload.detail
  return null
}

function fileName(disposition: string | null, fallback: string) {
  const encoded = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  if (encoded) return decodeURIComponent(encoded)
  return disposition?.match(/filename="([^"]+)"/i)?.[1] ?? fallback
}

export async function downloadFixedDocument(reviewId: string, items: FixItem[]) {
  const response = await fetch(new URL(`/api/v1/checks/${encodeURIComponent(reviewId)}/fix/apply`, env.VITE_API_URL ?? window.location.origin), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  }).catch(() => null)

  if (!response) throw new FixApplyError('Нет связи с сервером. Попробуйте ещё раз.')
  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null)
    throw new FixApplyError(errorText(payload) ?? 'Не удалось собрать исправленный документ.')
  }

  const url = URL.createObjectURL(await response.blob())
  const link = document.createElement('a')
  link.href = url
  link.download = fileName(response.headers.get('Content-Disposition'), 'Исправленный документ.docx')
  link.click()
  URL.revokeObjectURL(url)
  return Number(response.headers.get('X-Applied-Fixes') ?? items.length)
}
