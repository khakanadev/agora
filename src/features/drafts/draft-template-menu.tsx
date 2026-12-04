import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { Icon } from '@astryxdesign/core/Icon'
import { useQuery } from '@tanstack/react-query'
import { Check, ChevronDown } from 'lucide-react'
import { draftSubtypesQuery } from './queries'
import type { DraftSubtype, DraftType } from './schema'
import { fieldButtonClass } from './tool-button'

type DraftTemplateMenuProps = {
  type: DraftType | null
  value: string | null
  onChange: (subtype: string | null) => void
  isDisabled?: boolean
}

export function DraftTemplateMenu({ type, value, onChange, isDisabled }: DraftTemplateMenuProps) {
  const subtypes = useQuery(draftSubtypesQuery(type))
  const list = subtypes.data ?? []
  const current = list.find((subtype) => subtype.id === value)
  const hint = !type ? 'Сначала выберите тип акта' : subtypes.isError ? 'Не удалось загрузить шаблоны' : 'Подтип акта — подскажет структуру и формулировки'

  const item = (subtype: DraftSubtype) => ({
    id: subtype.id,
    label: subtype.label,
    onClick: () => onChange(subtype.id),
    endContent: subtype.id === value ? <Icon icon={Check} size="sm" color="accent" /> : undefined,
  })

  const core = list.filter((subtype) => subtype.isCore)
  const extended = list.filter((subtype) => !subtype.isCore)

  return (
    <DropdownMenu
      presentation="popover"
      hasChevron={false}
      menuWidth={320}
      menuMaxHeight={420}
      items={[
        { id: 'none', label: 'Без шаблона', onClick: () => onChange(null), endContent: value === null ? <Icon icon={Check} size="sm" color="accent" /> : undefined },
        ...(core.length > 0 ? [{ type: 'section' as const, id: 'core', title: 'Основные', items: core.map(item) }] : []),
        ...(extended.length > 0 ? [{ type: 'section' as const, id: 'extended', title: 'Дополнительные', items: extended.map(item) }] : []),
      ]}
      renderTrigger={(props) => (
        <button
          type="button"
          {...props}
          disabled={isDisabled || !type || subtypes.isPending || list.length === 0}
          title={current?.label ?? hint}
          aria-label={current ? `Шаблон: ${current.label}` : 'Шаблоны'}
          className={fieldButtonClass}
        >
          <span className="truncate">{current?.shortLabel ?? (type && subtypes.isPending ? 'Шаблоны…' : 'Шаблоны')}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0" strokeWidth={2.25} />
        </button>
      )}
    />
  )
}
