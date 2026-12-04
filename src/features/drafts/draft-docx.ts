import type { Draft, DraftProfile } from './schema'

const font = 'Times New Roman'
const pt = (size: number) => size * 2
const cm = (value: number) => Math.round(value * 567)

export async function buildDraftDocx(draft: Draft, profile: DraftProfile | undefined) {
  const { AlignmentType, Document, Packer, PageBreak, Paragraph, Tab, TabStopType, TextRun } = await import('docx')

  const centered = (text: string, options: { bold?: boolean; spacing?: number; after?: number; size?: number } = {}) =>
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: options.after ?? 0 },
      children: [new TextRun({ text, bold: options.bold, characterSpacing: options.spacing, size: options.size })],
    })

  const body = (text: string, options: { indent?: number; bold?: boolean; after?: number } = {}) =>
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      indent: { firstLine: cm(1.25), left: options.indent ? cm(options.indent) : undefined },
      spacing: { after: options.after ?? 0 },
      children: [new TextRun({ text, bold: options.bold })],
    })

  const clauses = draft.clauses.flatMap((clause, index) => [
    body(`${clause.number || index + 1}. ${clause.text ?? ''}`),
    ...clause.subclauses.map((subclause) => body(`${subclause.number} ${subclause.text ?? ''}`.trim())),
  ])

  const signature = new Paragraph({
    spacing: { before: 720 },
    tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }],
    children: [new TextRun({ children: [draft.signature.position ?? '', new Tab(), draft.signature.name ?? ''] })],
  })

  const executor = [draft.executor.name, draft.executor.phone].filter(Boolean)

  const attachments = draft.attachments.flatMap((attachment, index) => [
    new Paragraph({ children: [new PageBreak()] }),
    ...(attachment.mark ? [new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 240 }, children: [new TextRun(attachment.mark)] })] : []),
    centered(attachment.title ?? `Приложение ${index + 1}`, { bold: true, after: 240 }),
    ...(attachment.text ?? '').split(/\n+/).filter(Boolean).map((line) => body(line)),
  ])

  const document = new Document({
    styles: { default: { document: { run: { font, size: pt(14) }, paragraph: { spacing: { line: 240 } } } } },
    sections: [
      {
        properties: { page: { margin: { top: cm(2), bottom: cm(2), left: cm(3), right: cm(1.5) } } },
        children: [
          centered(draft.issuer.toUpperCase(), { bold: true, after: 240 }),
          ...(profile ? [centered(profile.printedKind, { bold: true, spacing: 60, after: 240 })] : []),
          centered(`от ____________ № ______${profile?.numberSuffix ?? ''}`, { after: 120 }),
          centered(`г. ${draft.place ?? 'Калининград'}`, { after: 480 }),
          ...(draft.title ? [centered(draft.title, { bold: true, after: 480 })] : []),
          ...(draft.preamble ? [body(draft.preamble, { after: profile?.operativeFormula ? 0 : 240 })] : []),
          ...(profile?.operativeFormula ? [body(profile.operativeFormula, { bold: true })] : []),
          ...clauses,
          signature,
          ...(executor.length > 0
            ? [new Paragraph({ spacing: { before: 960 }, children: [new TextRun({ text: executor.join(', '), size: pt(10) })] })]
            : []),
          ...attachments,
        ],
      },
    ],
  })

  return Packer.toBlob(document)
}
