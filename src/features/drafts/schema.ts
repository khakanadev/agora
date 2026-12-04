import { z } from 'zod'

export const draftTypeSchema = z.enum(['government_resolution', 'government_order', 'governor_decree', 'governor_order'])

export type DraftType = z.infer<typeof draftTypeSchema>

export function isDraftType(value: unknown): value is DraftType {
  return draftTypeSchema.safeParse(value).success
}

const text = z
  .string()
  .nullish()
  .transform((value) => value?.trim() || null)

export const draftProfileSchema = z
  .object({
    document_type: draftTypeSchema,
    label: z.string(),
    issuer: z.string(),
    printed_kind: z.string(),
    operative_formula: text,
    number_suffix: z.string(),
    required_fields: z.array(z.string()).default([]),
  })
  .transform((profile) => ({
    type: profile.document_type,
    label: profile.label,
    issuer: profile.issuer,
    printedKind: profile.printed_kind,
    operativeFormula: profile.operative_formula,
    numberSuffix: profile.number_suffix,
    requiredFields: profile.required_fields,
  }))

export const draftProfilesSchema = z.array(draftProfileSchema)

export const draftSubtypesSchema = z.array(
  z
    .object({
      id: z.string(),
      label: z.string(),
      short_label: text,
      priority: z.enum(['core', 'extended']).nullish().catch(null),
    })
    .transform((subtype) => ({ id: subtype.id, label: subtype.label, shortLabel: subtype.short_label ?? subtype.label, isCore: subtype.priority !== 'extended' })),
)

export type DraftSubtype = z.infer<typeof draftSubtypesSchema>[number]

export type DraftProfile = z.infer<typeof draftProfileSchema>

const legalBaseSchema = z.object({
  kind: text,
  date: text,
  number: text,
  title: text,
  source_url: text,
})

const subclauseSchema = z.object({
  id: z.string().default(''),
  number: z.string().default(''),
  text,
})

const clauseSchema = z.object({
  id: z.string().default(''),
  number: z.union([z.number(), z.string()]).transform(String).default(''),
  text,
  executor: text,
  deadline: text,
  subclauses: z.array(subclauseSchema).default([]),
})

const attachmentSchema = z.object({
  id: z.string().default(''),
  title: text,
  text,
  mark: text,
})

const explanatoryCheckSchema = z.object({
  status: z.string().default('unknown'),
  text,
})

const missingFieldSchema = z
  .object({
    path: z.string(),
    question: z.string(),
    blocks_review: z.boolean().default(true),
  })
  .transform((field) => ({ path: field.path, question: field.question, blocksReview: field.blocks_review }))

const reviewFlagSchema = z.object({
  code: z.string(),
  message: z.string(),
  resolved: z.boolean().default(false),
})

const registryActSchema = z.object({
  act_type: text,
  date: text,
  number: text,
  title: z.string(),
  issuer: text,
  source_url: text,
  match_type: text,
})

export type RegistryAct = z.infer<typeof registryActSchema>

const legalContextSchema = z.object({
  notes: z.array(z.string()).default([]),
  references: z.array(z.object({
    reference: z.object({ raw: text, title: text, act_type: text, number: text, date: text }),
    status: z.enum(['found', 'similar', 'not_found']).catch('not_found'),
    matched_act: registryActSchema.nullish(),
    similar_acts: z.array(registryActSchema).default([]),
    note: text,
  })).default([]),
})

const draftDocumentSchema = z.object({
  issuer: z.string(),
  place: text,
  title: text,
  preamble: text,
  legal_bases: z.array(legalBaseSchema).default([]),
  legal_context: legalContextSchema.nullish(),
  clauses: z.array(clauseSchema).default([]),
  attachments: z.array(attachmentSchema).default([]),
  signature_block: z.object({ position: text, name: text }).default({ position: null, name: null }),
  executor: z
    .object({ full_name: text, phone: text, department: text })
    .default({ full_name: null, phone: null, department: null }),
  explanatory_note: z
    .object({ title: text, checks: z.record(z.string(), explanatoryCheckSchema).default({}) })
    .default({ title: null, checks: {} }),
  missing_fields: z.array(missingFieldSchema).default([]),
  review_flags: z.array(reviewFlagSchema).default([]),
})

export const draftSchema = z
  .object({
    id: z.string(),
    document_type: draftTypeSchema.nullable().catch(null),
    status: z.string(),
    version: z.number().int(),
    title: text,
    issuer: z.string(),
    payload: draftDocumentSchema,
    pdf_url: text,
    docx_url: text,
    updated_at: z.string(),
  })
  .transform((draft) => ({
    id: draft.id,
    type: draft.document_type,
    status: draft.status,
    version: draft.version,
    title: draft.title ?? draft.payload.title,
    issuer: draft.issuer,
    pdfUrl: draft.pdf_url,
    docxUrl: draft.docx_url,
    updatedAt: draft.updated_at,
    place: draft.payload.place,
    preamble: draft.payload.preamble,
    legalBases: draft.payload.legal_bases,
    legalContext: draft.payload.legal_context ?? null,
    clauses: draft.payload.clauses,
    attachments: draft.payload.attachments,
    signature: draft.payload.signature_block,
    executor: {
      name: draft.payload.executor.full_name,
      phone: draft.payload.executor.phone,
      department: draft.payload.executor.department,
    },
    note: {
      title: draft.payload.explanatory_note.title,
      checks: Object.values(draft.payload.explanatory_note.checks).flatMap((check) => (check.text ? [check] : [])),
    },
    missingFields: draft.payload.missing_fields,
    reviewFlags: draft.payload.review_flags.filter((flag) => !flag.resolved),
  }))

export type Draft = z.infer<typeof draftSchema>

export function draftContentKey(draft: Draft) {
  return JSON.stringify([
    draft.title,
    draft.preamble,
    draft.legalBases,
    draft.legalContext,
    draft.clauses,
    draft.attachments,
    draft.signature,
    draft.executor,
    draft.note,
    draft.missingFields,
    draft.reviewFlags,
  ])
}

export const draftListSchema = z.object({
  items: z.array(draftSchema),
  total: z.number().int(),
})
export type MissingField = Draft['missingFields'][number]

export type Requisites = {
  signerPosition: string
  signerName: string
  executorName: string
  executorPhone: string
  executorDepartment: string
}

export type DraftFields = Requisites & {
  title: string
  date: string
  preamble: string
  body: string
  conclusion: string
}

export type DraftRequest = {
  type: DraftType
  subtype: string | null
  fields: DraftFields
  exampleText?: string
}

export const instructionLimits = { min: 3, max: 10_000 }
