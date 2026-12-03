import { Tooltip } from '@astryxdesign/core/Tooltip'
import { cn } from '@/lib/utils'
import { importanceLabel, typeMeta } from './dictionaries'
import type { DocumentType, Importance } from './schema'

const importanceBorder: Record<Importance, string> = {
  high: 'border-brand-high-border',
  medium: 'border-brand-medium-border',
  low: 'border-brand-low-border',
}

const importanceChip: Record<Importance, string> = {
  high: 'border-brand-high-border bg-brand-high-bg',
  medium: 'border-brand-medium-border bg-brand-medium-bg',
  low: 'border-brand-low-border bg-brand-low-bg',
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
    <Tooltip
      content={
        <span className="flex max-w-56 flex-col gap-0.5">
          <span className="font-semibold">{label}</span>
          <span className="opacity-80">{description}</span>
        </span>
      }
      hasHoverIndication={false}
      touchTrigger="none"
    >
      <span className="inline-grid size-[17px] place-items-center rounded-[3px] border border-brand-type-border bg-white text-brand-muted">
        <TypeIcon aria-hidden className="size-[11px]" strokeWidth={2} />
        <span className="sr-only">{label}</span>
      </span>
    </Tooltip>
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
    <span className={cn('flex h-[26px] flex-1 items-center justify-center rounded-[4px] border text-ui-sm text-black', className)}>
      {children}
    </span>
  )
}
