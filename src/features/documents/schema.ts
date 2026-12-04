import { z } from 'zod'

export const importanceSchema = z.enum(['critical', 'important', 'informational'])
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

const optionalText = z
  .string()
  .nullish()
  .transform((value) => value?.trim() || null)

const apiDocumentSchema = z.object({
  id: z.string(),
  title: z.string(),
  doc_type: optionalText,
  number: optionalText,
  authority: optionalText,
  publish_date: z.iso.date().nullish(),
  document_date: z.iso.date().nullish(),
  url: optionalText,
  importance: importanceSchema.nullish().catch(null),
  importance_score: z.number().nullish().catch(null),
  importance_type: documentTypeSchema.nullish().catch(null),
  summary: optionalText,
  short_summary: optionalText,
  detailed_summary: optionalText,
})

function toPreview(document: z.infer<typeof apiDocumentSchema>) {
  return {
    id: document.id,
    title: document.title,
    docType: document.doc_type,
    number: document.number,
    authority: document.authority,
    publishedAt: document.publish_date ?? document.document_date ?? null,
    score: document.importance_score ?? null,
    importance: document.importance ?? null,
    type: document.importance_type ?? null,
    summary: document.short_summary ?? document.summary,
    url: document.url,
  }
}

export const documentPreviewSchema = apiDocumentSchema.transform(toPreview)

export const documentDetailsSchema = apiDocumentSchema
  .extend({ text: optionalText })
  .transform((document) => ({
    ...toPreview(document),
    fullSummary: document.detailed_summary ?? document.summary,
    text: document.text,
  }))

export const documentPageSchema = z.object({
  items: z.array(documentPreviewSchema),
  total: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
})

export const searchResultSchema = z.object({
  query: z.string(),
  total: z.number().int().nonnegative(),
  items: z.array(documentPreviewSchema),
})

export type Importance = z.infer<typeof importanceSchema>
export type DocumentType = z.infer<typeof documentTypeSchema>
export type DocumentPreview = z.output<typeof documentPreviewSchema>
export type DocumentDetails = z.output<typeof documentDetailsSchema>

export type DocumentList = {
  items: DocumentPreview[]
  total: number
  page: number
  pageSize: number
}

export type DocumentFilters = {
  query: string
  importance: Importance | null
  type: DocumentType | null
  page: number
}
