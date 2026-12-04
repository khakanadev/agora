import { z } from 'zod'

export const checkStatusSchema = z.enum(['blocked', 'needs_work', 'ready_for_review'])
export const findingSeveritySchema = z.enum(['critical', 'major', 'minor', 'info'])

const evidenceSchema = z.object({
  page_from: z.number().int().nullish(),
  quote: z.string(),
})

const findingSchema = z.object({
  id: z.string(),
  severity: findingSeveritySchema.catch('info'),
  title: z.string(),
  explanation: z.string().nullish(),
  recommendation: z.string().nullish(),
  evidence: z.array(evidenceSchema).default([]),
})

export const checkReportSchema = z.object({
  review_id: z.string(),
  created_at: z.string(),
  status: checkStatusSchema.catch('needs_work'),
  summary: z.string().nullish(),
  document: z.object({
    metadata: z
      .object({
        title: z.string().nullish(),
        source_file: z.string().nullish(),
      })
      .default({}),
  }),
  scores: z.object({ overall: z.number().int() }),
  counts: z.object({
    critical: z.number().int(),
    major: z.number().int(),
    minor: z.number().int(),
    info: z.number().int(),
    total: z.number().int(),
  }),
  findings: z.array(findingSchema).default([]),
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
export type CheckReport = z.infer<typeof checkReportSchema>
export type CheckFinding = CheckReport['findings'][number]

export function reportTitle(report: CheckReport) {
  const title = report.document.metadata.title?.replace(/\s+/g, ' ').trim()
  return title || report.document.metadata.source_file || 'Документ без названия'
}
