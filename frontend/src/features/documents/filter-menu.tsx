import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { Icon } from '@astryxdesign/core/Icon'
import { Check, ChevronDown } from 'lucide-react'

type FilterOption<Value extends string> = {
  value: Value
  label: string
  description?: string
}

type FilterMenuProps<Value extends string> = {
  label: string
  emptyLabel: string
  value: Value | null
  options: FilterOption<Value>[]
  onChange: (value: Value | null) => void
}

export function FilterMenu<Value extends string>({ label, emptyLabel, value, options, onChange }: FilterMenuProps<Value>) {
  const current = options.find((option) => option.value === value)
  const choices = [{ value: null, label: emptyLabel, description: undefined }, ...options]

  return (
    <DropdownMenu
      presentation="popover"
      hasChevron={false}
      menuWidth={220}
      items={choices.map((choice) => ({
        id: choice.value ?? 'all',
        label: choice.label,
        description: choice.description,
        onClick: () => onChange(choice.value),
        endContent: choice.value === value ? <Icon icon={Check} size="sm" color="accent" /> : undefined,
      }))}
      renderTrigger={(props) => (
        <button
          type="button"
          {...props}
          aria-label={`${label}: ${current?.label ?? emptyLabel}`}
          className="inline-flex h-11 shrink-0 lg:h-[30px] items-center gap-2.5 rounded-[4px] bg-brand-control px-3.5 text-ui-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="grid text-left">
            {choices.map((choice) => (
              <span key={choice.value ?? 'all'} aria-hidden className="invisible col-start-1 row-start-1">
                {choice.label}
              </span>
            ))}
            <span className="col-start-1 row-start-1">{current?.label ?? emptyLabel}</span>
          </span>
          <ChevronDown aria-hidden className="size-3.5" strokeWidth={2.5} />
        </button>
      )}
    />
  )
}
