import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Icon } from '@astryxdesign/core/Icon'
import type { LucideIcon } from 'lucide-react'

type SectionPlaceholderProps = {
  title: string
  description: string
  icon: LucideIcon
}

export function SectionPlaceholder({ title, description, icon }: SectionPlaceholderProps) {
  return (
    <>
      <h1 className="sr-only" tabIndex={-1} data-page-title>
        {title}
      </h1>
      <div className="mx-auto w-full max-w-[1366px] px-4 py-10 lg:px-16">
        <EmptyState
              icon={<Icon icon={icon} />}
              title={title}
              description={description}
              actions={<Button label="К новым документам" variant="primary" href="/documents" />}
        />
      </div>
    </>
  )
}
