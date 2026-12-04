import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { ChevronDown } from 'lucide-react'
import { draftTemplates, type DraftTemplate } from './dictionaries'
import { fieldButtonClass } from './tool-button'

type DraftTemplateMenuProps = {
  isDisabled?: boolean
  onSelect: (template: DraftTemplate) => void
}

export function DraftTemplateMenu({ isDisabled, onSelect }: DraftTemplateMenuProps) {
  return (
    <DropdownMenu
      presentation="popover"
      hasChevron={false}
      menuWidth={260}
      items={draftTemplates.map((template) => ({
        id: template.id,
        label: template.label,
        onClick: () => onSelect(template),
      }))}
      renderTrigger={(props) => (
        <button type="button" {...props} disabled={isDisabled} title="Заполнить преамбулу, суть и заключение заготовкой" className={fieldButtonClass}>
          <span className="truncate">Шаблоны</span>
          <ChevronDown aria-hidden className="size-4 shrink-0" strokeWidth={2.25} />
        </button>
      )}
    />
  )
}
