import { HoverCard } from '@astryxdesign/core/HoverCard'
import { Text } from '@astryxdesign/core/Text'
import { cn } from '@/lib/utils'
import { importanceLabel, typeMeta } from './dictionaries'
import type { DocumentType, Importance } from './schema'

const importanceBorder: Record<Importance, string> = {
  critical: 'border-brand-high-border',
  important: 'border-brand-medium-border',
  informational: 'border-brand-low-border',
}

const importanceChip: Record<Importance, string> = {
  critical: 'border-brand-high-border bg-brand-high-bg',
  important: 'border-brand-medium-border bg-brand-medium-bg',
  informational: 'border-brand-low-border bg-brand-low-bg',
}

export function ImportanceBadge({ importance }: { importance: Importance }) {
  return (
    <span
      className={cn(
        'inline-flex h-[17px] items-center rounded-[3px] border bg-white px-[5px] text-ui-sm text-brand-muted',
        importanceBorder[importance],
      )}
    >
      {importanceLabel[importance]}
    </span>
  )
}

export function TypeBadge({ type }: { type: DocumentType }) {
  const { label, description, icon: TypeIcon } = typeMeta[type]
  return (
    <HoverCard
      label={label}
      placement="below"
      alignment="end"
      delay={150}
      hideDelay={100}
      touchTrigger="none"
      hasHoverIndication={false}
      content={
        <span className="flex max-w-64 flex-col gap-0.5">
          <Text>{label}</Text>
          <Text type="supporting" color="secondary">
            {description}
          </Text>
        </span>
      }
    >
      <span className="inline-grid size-[17px] place-items-center rounded-[3px] border border-brand-type-border bg-white text-brand-muted transition-colors hover:border-brand-control hover:bg-brand-type-bg hover:text-brand-accent">
        <TypeIcon aria-hidden className="size-[11px]" strokeWidth={2} />
        <span className="sr-only">{label}</span>
      </span>
    </HoverCard>
  )
}

export function ImportanceChip({ importance }: { importance: Importance }) {
  return <Chip className={importanceChip[importance]}>{importanceLabel[importance]}</Chip>
}

export function TypeChip({ type }: { type: DocumentType }) {
  return <Chip className="border-brand-type-border bg-brand-type-bg">{typeMeta[type].label}</Chip>
}

function Chip({ className, children }: { className: string; children: string }) {
  return (
    <span className={cn('flex h-[26px] flex-1 items-center justify-center rounded-[4px] border text-ui-sm text-brand-ink', className)}>
      {children}
    </span>
  )
}
