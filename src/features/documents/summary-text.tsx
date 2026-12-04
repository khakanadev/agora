import { cn } from '@/lib/utils'

type Block = { kind: 'heading' | 'paragraph'; text: string } | { kind: 'list'; items: string[] }

function parse(source: string) {
  const blocks: Block[] = []
  for (const raw of source.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const heading = /^#{1,6}\s+(.*)$/.exec(line)
    const bullet = /^[-*•]\s+(.*)$/.exec(line)
    const last = blocks.at(-1)
    if (heading?.[1]) blocks.push({ kind: 'heading', text: heading[1] })
    else if (bullet?.[1] && last?.kind === 'list') last.items.push(bullet[1])
    else if (bullet?.[1]) blocks.push({ kind: 'list', items: [bullet[1]] })
    else blocks.push({ kind: 'paragraph', text: line.replace(/\*\*(.+?)\*\*/g, '$1') })
  }
  return blocks
}

export function SummaryText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2 text-ui text-black', className)}>
      {parse(text).map((block, index) =>
        block.kind === 'heading' ? (
          <h2 key={index} className={cn('text-ui font-semibold text-black', index > 0 && 'mt-2')}>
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
