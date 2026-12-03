import { z } from 'zod'

export const importanceSchema = z.enum(['high', 'medium', 'low'])
export const documentTypeSchema = z.enum([
  'strategic',
  'normative',
  'financial',
  'social',
  'organizational',
  'personnel',
  'operational',
  'informational',
  'technical',
  'other',
])

export const documentPreviewSchema = z.object({
  id: z.string(),
  title: z.string(),
  publishedAt: z.iso.date(),
  importance: importanceSchema,
  type: documentTypeSchema,
  summary: z.string(),
  source: z.object({
    name: z.string(),
    url: z.url(),
  }),
})

export const documentListSchema = z.object({
  items: z.array(documentPreviewSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  newCount: z.number().int().nonnegative(),
})

export const documentDetailsSchema = documentPreviewSchema.extend({
  fullSummary: z.string(),
})

export type Importance = z.infer<typeof importanceSchema>
export type DocumentType = z.infer<typeof documentTypeSchema>
export type DocumentPreview = z.infer<typeof documentPreviewSchema>
export type DocumentList = z.infer<typeof documentListSchema>
export type DocumentDetails = z.infer<typeof documentDetailsSchema>

export type DocumentFilters = {
  query: string
  importance: Importance | null
  type: DocumentType | null
  page: number
}
