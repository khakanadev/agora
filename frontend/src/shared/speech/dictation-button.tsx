import { useEffect } from 'react'
import { useToast } from '@astryxdesign/core/Toast'
import { Mic } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MicrophoneHelpSheet } from './microphone-help-sheet'
import { isDictationSupported, useDictation } from './use-dictation'

type DictationButtonProps = {
  value: string
  onChange: (value: string) => void
  label: string
  isDisabled?: boolean
  className?: string
}

export function DictationButton(props: DictationButtonProps) {
  if (!isDictationSupported) return null
  return <Dictation {...props} />
}

function Dictation({ value, onChange, label, isDisabled = false, className }: DictationButtonProps) {
  const showToast = useToast()
  const { isListening, error, blocked, clearBlocked, toggle } = useDictation({ value, onChange })

  useEffect(() => {
    if (error) showToast({ uniqueID: 'dictation-error', type: 'error', body: error })
  }, [error, showToast])

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        disabled={isDisabled}
        aria-pressed={isListening}
        aria-label={isListening ? `Остановить диктовку — ${label}` : `Надиктовать — ${label}`}
        title={isListening ? 'Остановить диктовку' : 'Надиктовать голосом'}
        className={cn(
          'inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 lg:size-8',
          isListening ? 'bg-brand-primary text-white hover:bg-brand-primary-hover' : 'text-brand-muted group-focus-within:text-brand-accent hover:bg-brand-row-selected-bg hover:text-brand-accent',
          className,
        )}
      >
        {isListening ? <VoiceBars /> : <Mic aria-hidden className="size-4" strokeWidth={2} />}
      </button>
      <span aria-live="polite" className="sr-only">
        {isListening ? 'Слушаю' : ''}
      </span>
      <MicrophoneHelpSheet reason={blocked} onClose={clearBlocked} />
    </>
  )
}

function VoiceBars() {
  return (
    <span aria-hidden className="flex h-3.5 items-center gap-[3px]">
      <span className="h-2.5 w-[3px] rounded-full bg-current motion-safe:h-full motion-safe:animate-voice-a" />
      <span className="h-full w-[3px] rounded-full bg-current motion-safe:animate-voice-b" />
      <span className="h-2 w-[3px] rounded-full bg-current motion-safe:h-full motion-safe:animate-voice-c" />
    </span>
  )
}
