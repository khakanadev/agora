import type { DocumentPreview } from '@/features/documents/schema'

export const basisLimit = 10

export function basisTitle(document: DocumentPreview) {
  return document.title.replace(/\s+/g, ' ').trim()
}
