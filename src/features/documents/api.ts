import { z } from 'zod'
import { request } from '@/shared/api/http'
import { documentDetailsSchema, documentPageSchema, searchResultSchema, type DocumentPreview } from './schema'

const batchSize = 200
const maxBatches = 25

export async function fetchAllDocuments(signal?: AbortSignal) {
  const documents: DocumentPreview[] = []

  for (let batch = 0; batch < maxBatches; batch += 1) {
    const params = new URLSearchParams({ limit: String(batchSize), offset: String(batch * batchSize) })
    const page = await request(`/api/v1/documents?${params}`, documentPageSchema, { signal })
    documents.push(...page.items)
    if (page.items.length < batchSize || documents.length >= page.total) break
  }

  return documents
}

export async function searchDocuments(query: string, signal?: AbortSignal) {
  const params = new URLSearchParams({ q: query, limit: '100' })
  const data = await request(`/api/v1/search?${params}`, searchResultSchema, { signal })
  return data.items
}

export function fetchDocument(id: string, signal?: AbortSignal) {
  return request(`/api/v1/documents/${encodeURIComponent(id)}`, documentDetailsSchema, { signal })
}

const syncResultSchema = z.object({
  scanned: z.number().int(),
  created: z.number().int(),
  updated: z.number().int(),
  failed: z.number().int(),
})

export function syncDocuments() {
  return request('/api/v1/documents/sync', syncResultSchema, { method: 'POST' })
}

export function analyzeDocument(id: string) {
  return request(`/api/v1/documents/${encodeURIComponent(id)}/analyze`, documentDetailsSchema, { method: 'POST' })
}

const analysisResultSchema = z.object({
  processed: z.number().int(),
  analyzed: z.number().int(),
  failed: z.number().int(),
})

export function analyzePendingDocuments() {
  return request('/api/v1/documents/analyze-pending', analysisResultSchema, { method: 'POST' })
}

export async function fetchDocumentsTotal(signal?: AbortSignal) {
  const data = await request('/api/v1/metrics', z.object({ documents_total: z.number().int() }), { signal })
  return data.documents_total
}
