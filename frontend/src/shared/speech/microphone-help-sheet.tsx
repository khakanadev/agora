import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Globe, Keyboard, Lock, Mic, RefreshCw, Settings, Smartphone } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { media } from '@/shared/lib/breakpoints'
import {
  canOpenMaxSettings,
  canOpenSystemSettings,
  maxPlatform,
  openExternal,
  openMaxSettings,
  openSystemSettings,
} from '@/shared/platform/platform'
import type { MicrophoneBlock } from './use-dictation'

type Step = { icon: LucideIcon; text: string }

const androidSteps: Step[] = [
  { icon: Settings, text: 'Откройте «Настройки MAX» и разрешите мини-приложениям микрофон' },
  { icon: Smartphone, text: 'Если не помогло — «Настройки телефона» → MAX → Разрешения → Микрофон → «Разрешить»' },
  { icon: Mic, text: 'Вернитесь и снова нажмите на микрофон в поле' },
]

const webSteps: Step[] = [
  { icon: Lock, text: 'Нажмите на значок слева от адреса в браузере' },
  { icon: Mic, text: 'Разрешите сайту MAX доступ к микрофону' },
  { icon: RefreshCw, text: 'Обновите страницу и снова нажмите на микрофон в поле' },
]

const unsupportedSteps: Step[] = [
  { icon: Globe, text: 'Нажмите «Открыть в браузере» — agora. откроется на той же странице' },
  { icon: Mic, text: 'Разрешите браузеру микрофон и надиктуйте текст' },
  { icon: Keyboard, text: 'Или введите текст вручную — всё остальное в MAX работает' },
]

type MicrophoneHelpSheetProps = {
  reason: MicrophoneBlock | null
  onClose: () => void
}

export function MicrophoneHelpSheet({ reason, onClose }: MicrophoneHelpSheetProps) {
  const isDesktop = useMediaQuery(media.desktop)
  const isAndroid = maxPlatform() === 'android'
  const isDenied = reason === 'denied'
  const steps = isDenied ? (isAndroid ? androidSteps : webSteps) : unsupportedSteps

  return (
    <Drawer
      open={reason !== null}
      onOpenChange={(open) => !open && onClose()}
      swipeDirection={isDesktop ? 'right' : 'down'}
      showSwipeHandle={!isDesktop}
    >
      <DrawerContent>
        <DrawerHeader className="text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="text-ui font-semibold text-brand-ink">
            {isDenied ? 'Разрешите доступ к микрофону' : 'Голосовой ввод в MAX здесь недоступен'}
          </DrawerTitle>
          <DrawerDescription className="text-ui text-brand-nav-idle">
            {isDenied
              ? 'MAX не дал мини-приложению микрофон. Это настраивается один раз.'
              : 'MAX пока даёт мини-приложениям микрофон только на Android и в веб-версии. Надиктовать можно в браузере.'}
          </DrawerDescription>
        </DrawerHeader>
        <ol className="flex flex-col gap-3 p-4">
          {steps.map(({ icon: Icon, text }, index) => (
            <li key={text} className="flex items-center gap-3 text-ui text-brand-ink">
              <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-row-selected-bg text-brand-primary">
                <Icon className="size-4" strokeWidth={2} />
              </span>
              <span>
                <span className="font-semibold">{index + 1}.</span> {text}
              </span>
            </li>
          ))}
        </ol>
        <div className="flex flex-col gap-2 p-4 pt-0 pb-[calc(1rem+var(--safe-bottom))]">
          {isDenied && isAndroid && canOpenMaxSettings() && (
            <SheetButton isPrimary onClick={openMaxSettings}>
              Настройки MAX
            </SheetButton>
          )}
          {isDenied && isAndroid && canOpenSystemSettings() && <SheetButton onClick={openSystemSettings}>Настройки телефона</SheetButton>}
          {!isDenied && (
            <SheetButton isPrimary onClick={() => openExternal(window.location.href)}>
              Открыть в браузере
            </SheetButton>
          )}
          <SheetButton onClick={onClose}>Понятно</SheetButton>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

type SheetButtonProps = {
  isPrimary?: boolean
  onClick: () => void
  children: string
}

function SheetButton({ isPrimary = false, onClick, children }: SheetButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        isPrimary
          ? 'h-12 w-full rounded-[10px] bg-brand-primary text-ui font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
          : 'h-12 w-full rounded-[10px] border border-brand-row-border bg-brand-row-bg text-ui font-semibold text-brand-ink transition-colors hover:bg-brand-row-selected-bg hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
      }
    >
      {children}
    </button>
  )
}
