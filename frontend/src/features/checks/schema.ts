import { z } from 'zod'

export const checkStatusSchema = z.enum(['blocked', 'needs_work', 'ready_for_review'])
export const findingSeveritySchema = z.enum(['critical', 'major', 'minor', 'info'])
export const documentTypeSchema = z.enum(['government_resolution', 'government_order', 'governor_decree', 'governor_order'])

const evidenceSchema = z.object({
  page_from: z.number().int().nullish(),
  quote: z.string(),
})

const findingSchema = z.object({
  id: z.string(),
  type: z.string().default('other'),
  severity: findingSeveritySchema.catch('info'),
  title: z.string(),
  explanation: z.string().nullish(),
  recommendation: z.string().nullish(),
  evidence: z.array(evidenceSchema).default([]),
})

export const recommendationPrioritySchema = z.enum(['blocking', 'important', 'minor', 'question'])
export const actStatusSchema = z.enum(['active', 'repealed', 'unknown'])

const recommendationSchema = z.object({
  id: z.string(),
  finding_id: z.string().nullish(),
  finding_ids: z.array(z.string()).default([]),
  priority: recommendationPrioritySchema.catch('important'),
  action: z.string(),
  rationale: z.string().nullish(),
  suggested_text: z.string().nullish(),
  requires_legal_review: z.boolean().default(false),
})

const referenceSchema = z.object({
  id: z.string(),
  act_type: z.string(),
  number: z.string().nullish(),
  date: z.string().nullish(),
  date_text: z.string().nullish(),
  title: z.string().nullish(),
  registry_title: z.string().nullish(),
  issuer: z.string().nullish(),
  found_in_registry: z.boolean().default(false),
  status: actStatusSchema.nullish().catch(null),
  notes: z.string().nullish(),
  official_url: z.url(),
  official_url_kind: z.string().default('search'),
  source: z.string().default('publication.pravo.gov.ru'),
})

const optionalScore = z.number().int().min(0).max(100).nullish()

export const checkReportSchema = z.object({
  review_id: z.string(),
  created_at: z.string(),
  status: checkStatusSchema.catch('needs_work'),
  summary: z.string().nullish(),
  document_summary: z
    .object({
      short_summary: z.string().default(''),
      detailed_summary: z.string().default(''),
    })
    .nullish()
    .transform((value) => ({ short: value?.short_summary.trim() ?? '', detailed: value?.detailed_summary.trim() ?? '' })),
  document: z.object({
    document_type: documentTypeSchema.nullish().catch(null),
    type_confidence: z.number().min(0).max(1).catch(0).default(0),
    metadata: z
      .object({
        title: z.string().nullish(),
        source_file: z.string().nullish(),
        issuer: z.string().nullish(),
        printed_kind: z.string().nullish(),
        document_date: z.string().nullish(),
        registration_number: z.string().nullish(),
      })
      .default({}),
  }),
  scores: z.object({
    overall: z.number().int(),
    structure: optionalScore,
    completeness: optionalScore,
    language: optionalScore,
    consistency: optionalScore,
    external_compliance: optionalScore,
  }),
  counts: z.object({
    critical: z.number().int(),
    major: z.number().int(),
    minor: z.number().int(),
    info: z.number().int(),
    total: z.number().int(),
  }),
  findings: z.array(findingSchema).default([]),
  recommendations: z.array(recommendationSchema).default([]),
  references: z.array(referenceSchema).default([]),
  coverage: z.object({ limitations: z.array(z.string()).default([]) }).nullish(),
})

export const checkEventSchema = z.object({
  stage: z.string(),
  percent: z.number().min(0).max(100),
  message: z.string().default(''),
  report: checkReportSchema.nullish(),
  error: z.string().nullish(),
})

export type CheckStatus = z.infer<typeof checkStatusSchema>
export type FindingSeverity = z.infer<typeof findingSeveritySchema>
export type DocumentType = z.infer<typeof documentTypeSchema>
export type CheckReport = z.infer<typeof checkReportSchema>
export type CheckFinding = CheckReport['findings'][number]
export type CheckRecommendation = CheckReport['recommendations'][number]
export type CheckReference = CheckReport['references'][number]
export type RecommendationPriority = z.infer<typeof recommendationPrioritySchema>
export type ActStatus = z.infer<typeof actStatusSchema>

export function reportTitle(report: CheckReport) {
  const title = report.document.metadata.title?.replace(/\s+/g, ' ').trim()
  return title || report.document.metadata.source_file || 'Документ без названия'
}
