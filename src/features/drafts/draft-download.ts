import { env } from '@/shared/config/env'
import type { Draft } from './schema'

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

const formatLabel: Record<DraftFormat, string> = { pdf: 'PDF', docx: 'Word' }

export async function downloadDraft(draft: Draft, format: DraftFormat) {
  const path = (format === 'pdf' ? draft.pdfUrl : draft.docxUrl) ?? `/api/v1/drafts/${encodeURIComponent(draft.id)}/${format}`
  const url = new URL(path, env.VITE_API_URL ?? window.location.origin)
  url.searchParams.set('version', String(draft.version))
  const response = await fetch(url).catch(() => null)
  if (!response?.ok) throw new Error(`Не удалось получить ${formatLabel[format]} с сервера`)
  save(await response.blob(), fileName(draft, format))
}
