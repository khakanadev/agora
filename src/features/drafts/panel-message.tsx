type PanelMessageProps = {
  title: string
  description: string
  action: { label: string; onClick: () => void }
}

export function PanelMessage({ title, description, action }: PanelMessageProps) {
  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-ui font-semibold text-brand-ink">{title}</p>
      <p className="text-ui-md text-brand-muted">{description}</p>
      <button
        type="button"
        onClick={action.onClick}
        className="mt-1 h-11 rounded-[4px] bg-brand-primary px-4 text-ui font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:h-[30px] lg:text-ui-sm"
      >
        {action.label}
      </button>
    </div>
  )
}
