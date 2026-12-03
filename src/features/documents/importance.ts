import type { DocumentPreview, Importance } from './schema'

const levels: Importance[] = ['critical', 'important', 'informational']

type Scored = Pick<DocumentPreview, 'id' | 'score' | 'publishedAt'>

function compare(a: Scored, b: Scored) {
  return (b.score ?? 0) - (a.score ?? 0) || (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '') || a.id.localeCompare(b.id)
}

function levelAt(position: number, count: number) {
  return levels[Math.min(levels.length - 1, Math.floor((position * levels.length) / count))] ?? null
}

export type ImportanceRanking = (document: Scored) => Importance | null

export function rankImportance(documents: Scored[]): ImportanceRanking {
  const scored = documents.filter((document) => document.score !== null).sort(compare)
  const byId = new Map(scored.map((document, position) => [document.id, levelAt(position, scored.length)]))

  return (document) => {
    if (document.score === null) return null
    const known = byId.get(document.id)
    if (known !== undefined) return known
    if (scored.length === 0) return null
    const position = scored.filter((other) => compare(other, document) < 0).length
    return levelAt(position, scored.length)
  }
}
