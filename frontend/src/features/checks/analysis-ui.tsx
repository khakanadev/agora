import type { ComponentProps } from 'react'
import { Check, Clock, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn('rounded-[10px] border border-brand-row-border bg-brand-panel-bg px-4', className)} {...props} />
}

type ProgressBarProps = {
  label: string
  value: number | null
  isActive?: boolean
  className?: string
}

export function ProgressBar({ label, value, isActive = false, className }: ProgressBarProps) {
  const width = value === null ? 100 : Math.min(Math.max(value, 0), 100)

  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value ?? undefined}
      className={cn('relative block overflow-hidden rounded-full bg-brand-progress-track', className)}
    >
      <span
        className={cn(
          'absolute inset-y-0 left-0 rounded-full bg-brand-progress motion-safe:transition-[width] motion-safe:duration-500',
          (value === null || isActive) && 'motion-safe:animate-pulse',
          value === null && 'opacity-40',
        )}
        style={{ width: `${width}%` }}
      />
    </span>
  )
}

const marks = {
  found: { icon: Check, className: 'text-brand-low-border' },
  missing: { icon: TriangleAlert, className: 'text-brand-high-border' },
  waiting: { icon: Clock, className: 'text-brand-medium-border' },
}

export function StatusMark({ kind, className }: { kind: keyof typeof marks; className?: string }) {
  const { icon: Icon, className: tone } = marks[kind]
  return <Icon aria-hidden strokeWidth={1.75} className={cn('size-4.5 shrink-0', tone, className)} />
}

type ActionButtonProps = ComponentProps<'button'> & { tone?: 'soft' | 'primary' | 'cancel' }

const tones = {
  soft: 'bg-brand-button-soft text-brand-ink hover:brightness-95',
  primary: 'bg-brand-primary text-white hover:bg-brand-primary-hover',
  cancel: 'bg-brand-cancel-bg text-brand-ink hover:brightness-95',
}

export function ActionButton({ tone = 'soft', className, ...props }: ActionButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex h-11 items-center justify-center rounded-[4px] px-4 text-ui font-semibold transition-[filter,background-color] lg:h-8',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        'disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:hover:brightness-100',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
