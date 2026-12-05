import { cn } from '@/lib/utils'

type Block = { kind: 'heading' | 'paragraph'; text: string } | { kind: 'list'; items: string[] }

const fieldLine = /^[А-ЯЁA-Z][А-Яа-яЁёA-Za-z ]{1,24}:\s/

function parse(source: string) {
  const blocks: Block[] = []
  let isOpen = false
  for (const raw of source.split('\n')) {
    const line = raw.trim()
    if (!line) {
      isOpen = false
      continue
    }
    const heading = /^#{1,6}\s+(.*)$/.exec(line)
    const bullet = /^[-*•]\s+(.*)$/.exec(line)
    const last = blocks.at(-1)
    if (heading?.[1]) {
      blocks.push({ kind: 'heading', text: heading[1] })
      isOpen = false
    } else if (bullet?.[1]) {
      if (last?.kind === 'list') last.items.push(bullet[1])
      else blocks.push({ kind: 'list', items: [bullet[1]] })
      isOpen = true
    } else if (isOpen && last?.kind === 'list') {
      last.items[last.items.length - 1] += ` ${line}`
    } else if (isOpen && last?.kind === 'paragraph' && !fieldLine.test(line)) {
      last.text += ` ${line}`
    } else {
      blocks.push({ kind: 'paragraph', text: line })
      isOpen = true
    }
  }
  return blocks.map((block) => (block.kind === 'paragraph' ? { ...block, text: block.text.replace(/\*\*(.+?)\*\*/g, '$1') } : block))
}

export function SummaryText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2 text-ui text-brand-ink', className)}>
      {parse(text).map((block, index) =>
        block.kind === 'heading' ? (
          <h2 key={index} className={cn('text-ui font-semibold text-brand-ink', index > 0 && 'mt-2')}>
            {block.text}
          </h2>
        ) : block.kind === 'list' ? (
          <ul key={index} className="flex list-disc flex-col gap-1 pl-4 text-ui">
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="text-ui">
            {block.text}
          </p>
        ),
      )}
    </div>
  )
}
