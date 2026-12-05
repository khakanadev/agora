import { downloadFromApi } from '@/shared/platform/platform'
import type { Draft } from './schema'

export type DraftFormat = 'pdf' | 'docx'

function fileName(draft: Draft, format: DraftFormat) {
  const title = (draft.title ?? 'Черновик').replace(/[\\/:*?"<>|«»]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80)
  return `${title} (версия ${draft.version}).${format}`
}

export function draftFileUrl(draft: Draft, format: DraftFormat) {
  const base = (format === 'pdf' ? draft.pdfUrl : draft.docxUrl) ?? `/api/v1/drafts/${encodeURIComponent(draft.id)}/${format}`
  return `${base}${base.includes('?') ? '&' : '?'}version=${draft.version}`
}

export function downloadDraft(draft: Draft, format: DraftFormat) {
  downloadFromApi(draftFileUrl(draft, format), fileName(draft, format))
}
