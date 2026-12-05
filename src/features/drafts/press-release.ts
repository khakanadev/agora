import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'
import { request } from '@/shared/api/http'

export const pressTones = [
  { id: 'official', label: 'Для сайта' },
  { id: 'social', label: 'Для соцсетей' },
] as const

export type PressTone = (typeof pressTones)[number]['id']

export const pressInstructionMax = 5000

const text = z.string().nullish().transform((value) => value?.trim() || null)
const lines = z.array(z.string()).catch([]).transform((items) => items.map((item) => item.trim()).filter(Boolean))

const pressReleaseSchema = z
  .object({
    id: z.string(),
    tone: z.enum(['official', 'social']).catch('official'),
    payload: z.object({
      headline: z.string(),
      lead: z.string(),
      body: lines,
      key_facts: lines,
      quote: z.object({ author: text, position: text, text: z.string() }).nullish().catch(null),
      contacts: z.object({ department: text, name: text, phone: text, email: text }).nullish().catch(null),
      hashtags: lines,
      missing_info: lines,
    }),
    is_stale: z.boolean().catch(false),
    created_at: z.string(),
  })
  .transform((release) => ({
    id: release.id,
    tone: release.tone,
    headline: release.payload.headline.trim(),
    lead: release.payload.lead.trim(),
    body: release.payload.body,
    keyFacts: release.payload.key_facts,
    quote: release.payload.quote?.text.trim() ? release.payload.quote : null,
    contacts: release.payload.contacts,
    hashtags: release.payload.hashtags,
    missingInfo: release.payload.missing_info,
    isStale: release.is_stale,
    createdAt: release.created_at,
  }))

export type PressRelease = z.infer<typeof pressReleaseSchema>

const releasesPath = (draftId: string) => `/api/v1/drafts/${encodeURIComponent(draftId)}/press-releases`

export const pressReleasesQuery = (draftId: string) =>
  queryOptions({
    queryKey: ['drafts', 'press-releases', draftId],
    queryFn: ({ signal }) => request(releasesPath(draftId), z.array(pressReleaseSchema), { signal }),
  })

export function generatePressRelease(draftId: string, tone: PressTone, instruction: string) {
  return request(releasesPath(draftId), pressReleaseSchema, {
    method: 'POST',
    body: { tone, instruction: instruction.trim() || undefined },
  })
}

export function latestRelease(releases: PressRelease[], tone: PressTone) {
  return releases.filter((release) => release.tone === tone).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null
}

export function releaseText(release: PressRelease) {
  const contacts = release.contacts
  const contactLine = contacts && [contacts.department, contacts.name, contacts.phone, contacts.email].filter(Boolean).join(', ')
  const quote = release.quote && [`«${release.quote.text.trim()}»`, [release.quote.author, release.quote.position].filter(Boolean).join(', ')].filter(Boolean).join(' — ')
  return [
    release.headline,
    release.lead,
    ...release.body,
    release.keyFacts.map((fact) => `• ${fact}`).join('\n'),
    quote,
    contactLine && `Контакты: ${contactLine}`,
    release.hashtags.join(' '),
  ]
    .filter(Boolean)
    .join('\n\n')
}
