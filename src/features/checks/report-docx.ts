import { formatDate } from '@/shared/lib/format'
import { actStatusLabel, severityLabel } from './levels'
import type { ReportIssue } from './report-details'
import { withoutServiceCodes } from './service-codes'
import { reportTitle, type CheckReference, type CheckReport } from './schema'

const font = 'Times New Roman'
const pt = (size: number) => size * 2
const cm = (value: number) => Math.round(value * 567)

function referenceName(reference: CheckReference) {
  const head = [reference.act_type, reference.number && `№ ${reference.number}`].filter(Boolean).join(' ')
  const date = reference.date ? `от ${formatDate(reference.date)}` : reference.date_text ? `от ${reference.date_text}` : null
  return [head, date].filter(Boolean).join(' ')
}

export async function buildReportDocx(report: CheckReport, issues: ReportIssue[], summary: string) {
  const { AlignmentType, Document, ExternalHyperlink, Packer, Paragraph, TextRun } = await import('docx')

  const paragraph = (text: string, options: { bold?: boolean; italics?: boolean; size?: number; before?: number; after?: number; indent?: number; color?: string } = {}) =>
    new Paragraph({
      spacing: { before: options.before ?? 0, after: options.after ?? 80 },
      indent: options.indent ? { left: cm(options.indent) } : undefined,
      children: [new TextRun({ text, bold: options.bold, italics: options.italics, size: options.size, color: options.color })],
    })

  const issueBlocks = issues.flatMap((issue, index) => {
    const finding = issue.finding
    const quote = finding?.evidence.find((item) => item.quote.trim())
    const heading = finding ? `${index + 1}. ${withoutServiceCodes(finding.title)} — ${severityLabel[finding.severity].toLowerCase()}` : `${index + 1}. Рекомендация`
    const fixes = issue.recommendations.length > 0 ? issue.recommendations : []
    return [
      paragraph(heading, { bold: true, before: 240 }),
      ...(finding?.explanation ? [paragraph(withoutServiceCodes(finding.explanation), { indent: 0.6 })] : []),
      ...(quote
        ? [paragraph(`«${quote.quote.replace(/\s+/g, ' ').trim()}»${quote.page_from ? ` (стр. ${quote.page_from})` : ''}`, { italics: true, indent: 0.6, color: '555555' })]
        : []),
      ...(fixes.length > 0 || finding?.recommendation ? [paragraph('Как исправить:', { bold: true, indent: 0.6, before: 60 })] : []),
      ...fixes.flatMap((recommendation) => [
        paragraph(withoutServiceCodes(recommendation.action), { indent: 0.6 }),
        ...(recommendation.rationale ? [paragraph(withoutServiceCodes(recommendation.rationale), { indent: 0.6, color: '555555' })] : []),
        ...(recommendation.suggested_text ? [paragraph(`Предлагаемая редакция: ${recommendation.suggested_text}`, { indent: 0.6 })] : []),
        ...(recommendation.requires_legal_review ? [paragraph('Нужна проверка юриста.', { indent: 0.6, italics: true })] : []),
      ]),
      ...(fixes.length === 0 && finding?.recommendation ? [paragraph(withoutServiceCodes(finding.recommendation), { indent: 0.6 })] : []),
    ]
  })

  const references = report.references.flatMap((reference) => {
    const status = reference.status ?? (reference.found_in_registry ? 'unknown' : null)
    const name = reference.registry_title ?? reference.title
    return [
      new Paragraph({
        spacing: { before: 120, after: 40 },
        children: [
          new ExternalHyperlink({
            link: reference.official_url,
            children: [new TextRun({ text: referenceName(reference), style: 'Hyperlink', bold: true })],
          }),
        ],
      }),
      ...(name ? [paragraph(name, { indent: 0.6 })] : []),
      paragraph(status ? actStatusLabel[status] : 'Не найден на портале', { indent: 0.6, color: '555555' }),
    ]
  })

  const document = new Document({
    styles: { default: { document: { run: { font, size: pt(12) }, paragraph: { spacing: { line: 276 } } } } },
    sections: [
      {
        properties: { page: { margin: { top: cm(2), bottom: cm(2), left: cm(2.5), right: cm(1.5) } } },
        children: [
          paragraph('Итог анализа документа', { size: pt(10), color: '4368F3', bold: true }),
          new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 120 }, children: [new TextRun({ text: reportTitle(report), bold: true, size: pt(16) })] }),
          ...(report.document.metadata.source_file ? [paragraph(`Файл: ${report.document.metadata.source_file}`, { color: '777777', size: pt(10) })] : []),
          paragraph(summary, { after: 200 }),
          paragraph('Ошибки и как их исправить', { bold: true, size: pt(14), before: 200 }),
          ...(issueBlocks.length > 0 ? issueBlocks : [paragraph('Ошибки не обнаружены.')]),
          ...(references.length > 0 ? [paragraph('Упомянутые акты', { bold: true, size: pt(14), before: 360 }), ...references] : []),
        ],
      },
    ],
  })

  return Packer.toBlob(document)
}

export async function downloadReportDocx(report: CheckReport, issues: ReportIssue[], summary: string) {
  const blob = await buildReportDocx(report, issues, summary)
  const name = reportTitle(report).replace(/[\\/:*?"<>|«»]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 80)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `Итог анализа — ${name}.docx`
  link.click()
  URL.revokeObjectURL(url)
}
