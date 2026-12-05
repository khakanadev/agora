export function PdfFileIcon() {
  return (
    <svg aria-hidden viewBox="0 0 36 40" className="h-10 w-9 shrink-0">
      <path
        d="M9.5 .5h14l12 12v23a4 4 0 0 1-4 4h-22a4 4 0 0 1-4-4v-31a4 4 0 0 1 4-4Z"
        className="fill-white stroke-brand-file-stroke"
      />
      <path d="M23.5 .5v9a3 3 0 0 0 3 3h9" className="fill-none stroke-brand-file-stroke" />
      <rect y="18" width="28.5" height="16" rx="3" className="fill-brand-alert" />
      <text x="14.25" y="30.2" textAnchor="middle" fontSize="10.5" fontWeight="600" className="fill-white">
        PDF
      </text>
    </svg>
  )
}
