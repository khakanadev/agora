import { env } from '@/shared/config/env'
import { buildDraftDocx } from './draft-docx'
import type { Draft, DraftProfile } from './schema'

export type DraftFormat = 'pdf' | 'docx'

function fileName(draft: Draft, format: DraftFormat) {
  const title = (draft.title ?? 'Черновик').replace(/[\\/:*?"<>|«»]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80)
  return `${title} (версия ${draft.version}).${format}`
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

async function fetchPdf(draft: Draft) {
  const path = draft.pdfUrl ?? `/api/v1/drafts/${encodeURIComponent(draft.id)}/pdf`
  const url = new URL(path, env.VITE_API_URL ?? window.location.origin)
  url.searchParams.set('version', String(draft.version))
  const response = await fetch(url).catch(() => null)
  if (!response?.ok) throw new Error('Не удалось получить PDF с сервера')
  return response.blob()
}

export async function downloadDraft(draft: Draft, profile: DraftProfile | undefined, format: DraftFormat) {
  const blob = format === 'pdf' ? await fetchPdf(draft) : await buildDraftDocx(draft, profile)
  save(blob, fileName(draft, format))
}
