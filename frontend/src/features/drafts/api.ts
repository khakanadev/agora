import { runDraft, type DraftProgressHandler } from './draft-socket'
import { ApiError, request } from '@/shared/api/http'
import { documentPageSchema, documentPreviewSchema } from '@/features/documents/schema'
import { draftListSchema, draftProfilesSchema, draftSchema, draftSubtypesSchema, type DraftRequest, type DraftType } from './schema'

export function fetchDraftProfiles(signal?: AbortSignal) {
  return request('/api/v1/drafts/templates', draftProfilesSchema, { signal })
}

export function fetchDraftSubtypes(type: DraftType, signal?: AbortSignal) {
  return request(`/api/v1/drafts/templates/subtypes?document_type=${encodeURIComponent(type)}`, draftSubtypesSchema, { signal })
}

export function fetchDraft(id: string, signal?: AbortSignal) {
  return request(`/api/v1/drafts/${encodeURIComponent(id)}`, draftSchema, { signal })
}

export function createDraft({ type, subtype, fields, basisIds }: DraftRequest, onProgress?: DraftProgressHandler) {
  const optional = (value: string) => value.trim() || undefined

  return runDraft({
    action: 'generate',
    payload: {
      document_type: type,
      subtype: subtype ?? undefined,
      title: optional(fields.title),
      preamble: fields.preamble.trim(),
      body: fields.body.trim(),
      conclusion: fields.conclusion.trim(),
      basis_document_ids: basisIds.length > 0 ? basisIds : undefined,
      signer_position: optional(fields.signerPosition),
      signer_name: optional(fields.signerName),
      executor_name: optional(fields.executorName),
      executor_phone: optional(fields.executorPhone),
      executor_department: optional(fields.executorDepartment),
    },
  }, onProgress)
}

export function fetchRecentDrafts(signal?: AbortSignal) {
  return request('/api/v1/drafts?limit=10', draftListSchema, { signal })
}

export function reviseDraft(id: string, instruction: string, onProgress?: DraftProgressHandler) {
  return runDraft({ action: 'revise', draft_id: id, instruction: instruction.trim() }, onProgress)
}

export function answerDraft(id: string, answers: Record<string, string>, onProgress?: DraftProgressHandler) {
  return runDraft({ action: 'answers', draft_id: id, answers }, onProgress)
}

export function uploadBasisDocument(file: File) {
  const body = new FormData()
  body.append('file', file)
  return request('/api/v1/documents/upload', documentPreviewSchema, { method: 'POST', body })
}

export async function fetchBasisLibrary(signal?: AbortSignal) {
  const data = await request('/api/v1/documents?source=user_upload&limit=100', documentPageSchema, { signal })
  return data.items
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
