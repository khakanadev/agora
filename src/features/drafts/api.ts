import { z } from 'zod'
import { runDraft, type DraftProgressHandler } from './draft-socket'
import { ApiError, request } from '@/shared/api/http'
import { draftListSchema, draftProfilesSchema, draftSchema, type DraftRequest } from './schema'

export function fetchDraftProfiles(signal?: AbortSignal) {
  return request('/api/v1/drafts/templates', draftProfilesSchema, { signal })
}

export function fetchDraft(id: string, signal?: AbortSignal) {
  return request(`/api/v1/drafts/${encodeURIComponent(id)}`, draftSchema, { signal })
}

export function createDraft({ type, prompt, requisites, exampleText }: DraftRequest, onProgress?: DraftProgressHandler) {
  const optional = (value: string) => value.trim() || undefined

  return runDraft({
    action: 'generate',
    payload: {
      example_text: exampleText,
      document_type: type,
      prompt: prompt.trim(),
      signer_position: optional(requisites.signerPosition),
      signer_name: optional(requisites.signerName),
      executor_name: optional(requisites.executorName),
      executor_phone: optional(requisites.executorPhone),
    },
  }, onProgress)
}

export function fetchRecentDrafts(signal?: AbortSignal) {
  return request('/api/v1/drafts?limit=5', draftListSchema, { signal })
}

export function reviseDraft(id: string, instruction: string, onProgress?: DraftProgressHandler) {
  return runDraft({ action: 'revise', draft_id: id, instruction: instruction.trim() }, onProgress)
}

export function answerDraft(id: string, answers: Record<string, string>, onProgress?: DraftProgressHandler) {
  return runDraft({ action: 'answers', draft_id: id, answers }, onProgress)
}

export function uploadExample(file: File) {
  const body = new FormData()
  body.append('file', file)
  return request('/api/v1/drafts/example', z.object({ filename: z.string(), text: z.string().max(30_000), chars: z.number().int() }), { method: 'POST', body })
}

export function improvePrompt(type: DraftRequest['type'], prompt: string) {
  return request('/api/v1/drafts/improve-prompt', z.object({ prompt: z.string().min(10).max(20_000) }), {
    method: 'POST', body: { document_type: type, prompt },
  })
}

export function errorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    const body = error.body
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') {
      return body.message
    }
    if (error.status === 404) return 'Проект не найден — возможно, его удалили.'
  }
  return error instanceof Error && !(error instanceof ApiError) ? error.message : fallback
}
