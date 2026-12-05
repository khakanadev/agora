import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { request } from '@/shared/api/http'

export const noteTextMax = 5000

const noteSchema = z
  .object({
    id: z.string(),
    text: z.string(),
    quote: z.string().nullish(),
    page: z.number().int().nullish(),
    status: z.enum(['open', 'resolved']).catch('open'),
    created_at: z.string(),
    updated_at: z.string(),
  })
  .transform((note) => ({
    id: note.id,
    text: note.text,
    quote: note.quote?.trim() || null,
    page: note.page ?? null,
    isResolved: note.status === 'resolved',
    createdAt: note.created_at,
    updatedAt: note.updated_at,
  }))

const notesSchema = z.object({ items: z.array(noteSchema), total: z.number().int().nonnegative() })

export type DocumentNote = z.infer<typeof noteSchema>

const notesPath = (documentId: string) => `/api/v1/documents/${encodeURIComponent(documentId)}/notes`

export const documentNotesQuery = (documentId: string) =>
  queryOptions({
    queryKey: ['documents', 'notes', documentId],
    queryFn: async ({ signal }) => (await request(notesPath(documentId), notesSchema, { signal })).items,
  })

export function createNote(documentId: string, text: string) {
  return request(notesPath(documentId), noteSchema, { method: 'POST', body: { text: text.trim() } })
}

export function updateNote(documentId: string, noteId: string, changes: { text?: string; status?: 'open' | 'resolved' }) {
  return request(`${notesPath(documentId)}/${encodeURIComponent(noteId)}`, noteSchema, { method: 'PATCH', body: changes })
}

export function deleteNote(documentId: string, noteId: string) {
  return request(`${notesPath(documentId)}/${encodeURIComponent(noteId)}`, z.null(), { method: 'DELETE' })
}

export function sortNotes(notes: DocumentNote[]) {
  return [...notes].sort((a, b) => Number(a.isResolved) - Number(b.isResolved) || b.createdAt.localeCompare(a.createdAt))
}
