import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { Icon } from '@astryxdesign/core/Icon'
import { Check, ChevronDown } from 'lucide-react'
import type { RefObject } from 'react'
import { cn } from '@/lib/utils'
import { draftTypeOptions } from './dictionaries'
import type { DraftType } from './schema'
import { toolButtonClass } from './tool-button'

type DraftTypeMenuProps = {
  isDisabled?: boolean
  value: DraftType | null
  onChange: (value: DraftType) => void
  triggerRef: RefObject<HTMLButtonElement | null>
}

export function DraftTypeMenu({ value, onChange, triggerRef, isDisabled }: DraftTypeMenuProps) {
  const current = draftTypeOptions.find((option) => option.value === value)

  return (
    <DropdownMenu
      presentation="popover"
      hasChevron={false}
      menuWidth={240}
      items={draftTypeOptions.map((option) => ({
        id: option.value,
        label: option.label,
        onClick: () => onChange(option.value),
        endContent: option.value === value ? <Icon icon={Check} size="sm" color="accent" /> : undefined,
      }))}
      renderTrigger={(props) => (
        <button
          type="button"
          {...props}
          disabled={isDisabled}
          ref={(element) => {
            props.ref(element)
            triggerRef.current = element
          }}
          aria-label={current ? `Тип документа: ${current.label}` : 'Тип документа: не выбран'}
          className={cn(toolButtonClass, 'gap-1.5 pr-3.5')}
        >
          {current?.label ?? 'Тип документа'}
          <ChevronDown aria-hidden className="size-3.5 shrink-0" strokeWidth={2.25} />
        </button>
      )}
    />
  )
}
