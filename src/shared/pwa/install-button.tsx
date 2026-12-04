import { useState } from 'react'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Download, Share, SquarePlus } from 'lucide-react'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { media } from '@/shared/lib/breakpoints'
import { useInstallPrompt } from './install-prompt'

const steps = [
  { icon: Share, text: 'Нажмите «Поделиться» внизу экрана Safari' },
  { icon: SquarePlus, text: 'Выберите «На экран „Домой“»' },
  { icon: Download, text: 'Нажмите «Добавить» — agora. появится среди приложений' },
]

export function InstallButton() {
  const { mode, install } = useInstallPrompt()
  const [isGuideOpen, setGuideOpen] = useState(false)
  const isDesktop = useMediaQuery(media.desktop)
  if (!mode) return null

  return (
    <>
      <button
        type="button"
        onClick={() => (mode === 'prompt' ? void install() : setGuideOpen(true))}
        aria-label="Установить приложение"
        className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-[8px] border border-brand-row-border bg-brand-row-bg px-2.5 text-ui font-medium text-brand-nav-idle transition-colors hover:bg-brand-row-selected-bg hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:h-[34px] lg:px-3"
      >
        <Download aria-hidden className="size-4" strokeWidth={2} />
        <span className="hidden lg:inline">Установить</span>
      </button>

      <Drawer open={isGuideOpen} onOpenChange={setGuideOpen} swipeDirection={isDesktop ? 'right' : 'down'} showSwipeHandle={!isDesktop}>
        <DrawerContent>
          <DrawerHeader className="text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
            <DrawerTitle className="text-ui font-semibold text-brand-ink">Установить agora. на iPhone</DrawerTitle>
            <DrawerDescription className="text-ui text-brand-nav-idle">Приложение откроется с экрана «Домой» в отдельном окне, как обычное.</DrawerDescription>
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
          <div className="p-4 pt-0 pb-[calc(1rem+var(--safe-bottom))]">
            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="h-12 w-full rounded-[10px] bg-brand-primary text-ui font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Понятно
            </button>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  )
}
