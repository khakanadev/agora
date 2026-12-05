import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { Icon } from '@astryxdesign/core/Icon'
import { Check, ChevronDown } from 'lucide-react'
import type { RefObject } from 'react'
import { draftTypeOptions } from './dictionaries'
import type { DraftType } from './schema'
import { fieldButtonClass } from './tool-button'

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
      menuWidth={260}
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
          aria-label={current ? `Тип акта: ${current.label}` : 'Тип акта, обязательно'}
          className={fieldButtonClass}
        >
          <span className="truncate">
            {current?.label ?? (
              <>
                Тип акта<span className="text-brand-alert">*</span>
              </>
            )}
          </span>
          <ChevronDown aria-hidden className="size-4 shrink-0" strokeWidth={2.25} />
        </button>
      )}
    />
  )
}
