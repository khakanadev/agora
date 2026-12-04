import { cn } from '@/lib/utils'
import { checkLevels } from './levels'
import type { CheckStatus } from './schema'

const sizes = {
  sm: { box: 'size-9', stroke: 3, score: 'text-ui-sm', label: 'text-ui-sm', gap: 'gap-0.5' },
  lg: { box: 'size-20', stroke: 4, score: 'text-xl', label: 'text-ui', gap: 'gap-1.5' },
}

type CheckRingProps = {
  status: CheckStatus
  score: number
  size?: keyof typeof sizes
}

export function CheckRing({ status, score, size = 'sm' }: CheckRingProps) {
  const level = checkLevels[status]
  const config = sizes[size]
  const value = Math.round(Math.min(Math.max(score, 0), 100))
  const radius = 22 - config.stroke / 2
  const circumference = 2 * Math.PI * radius

  return (
    <span className={cn('flex shrink-0 flex-col items-center', config.gap)}>
      <span className={cn('relative grid place-items-center', config.box)}>
        <svg aria-hidden viewBox="0 0 44 44" className="absolute inset-0 size-full -rotate-90">
          <circle cx="22" cy="22" r={radius} fill="none" strokeWidth={config.stroke} className="stroke-brand-track" />
          <circle
            cx="22"
            cy="22"
            r={radius}
            fill="none"
            strokeWidth={config.stroke}
            strokeLinecap="round"
            strokeDasharray={`${(value / 100) * circumference} ${circumference}`}
            className={cn(level.ring, 'motion-safe:transition-[stroke-dasharray] motion-safe:duration-500')}
          />
        </svg>
        <span className={cn('relative font-bold text-brand-ink tabular-nums', config.score)}>{value}</span>
      </span>
      <span className={cn('font-medium', level.text, config.label)}>{level.label}</span>
    </span>
  )
}
