import { Landmark, MessageCircle } from 'lucide-react'
import { useId } from 'react'
import { cn } from '@/lib/utils'
import { pressTones, type PressTone } from './press-release'

const icons = { official: Landmark, social: MessageCircle } satisfies Record<PressTone, unknown>

type ToneSwitchProps = {
  value: PressTone
  onChange: (tone: PressTone) => void
}

export function ToneSwitch({ value, onChange }: ToneSwitchProps) {
  const name = useId()

  return (
    <div role="radiogroup" aria-label="Где опубликовать" className="relative grid grid-cols-2 rounded-[10px] bg-brand-row-bg p-1">
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-[7px] bg-brand-primary shadow-pill motion-safe:transition-transform motion-safe:duration-350 motion-safe:ease-glide',
          value === 'social' && 'translate-x-full',
        )}
      />
      {pressTones.map((tone) => {
        const Icon = icons[tone.id]
        const isActive = tone.id === value
        return (
          <label
            key={tone.id}
            className={cn(
              'relative z-10 flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] text-ui-sm font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-ring lg:h-8',
              isActive ? 'text-white' : 'text-brand-nav-idle hover:text-brand-accent',
            )}
          >
            <input type="radio" name={name} value={tone.id} checked={isActive} onChange={() => onChange(tone.id)} className="sr-only" />
            <Icon aria-hidden className="size-3.5" strokeWidth={2.25} />
            {tone.label}
          </label>
        )
      })}
    </div>
  )
}
