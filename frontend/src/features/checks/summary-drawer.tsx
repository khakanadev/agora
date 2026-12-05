import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { media } from '@/shared/lib/breakpoints'
import { SummaryText } from '@/shared/ui/summary-text'
import { reportTitle, type CheckReport } from './schema'

type SummaryDrawerProps = {
  report: CheckReport
  isOpen: boolean
  onClose: () => void
}

export function SummaryDrawer({ report, isOpen, onClose }: SummaryDrawerProps) {
  const isDesktop = useMediaQuery(media.desktop)
  const { short, detailed } = report.document_summary

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()} swipeDirection={isDesktop ? 'right' : 'down'} showSwipeHandle={!isDesktop}>
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:40rem] data-[swipe-axis=y]:h-[calc(100dvh-4rem)]">
        <div className="flex min-h-0 flex-1 flex-col">
          <DrawerHeader className="border-b border-brand-divider pb-3 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
            <DrawerTitle className="text-ui font-semibold text-brand-ink">Краткая сводка</DrawerTitle>
            <DrawerDescription className="text-ui text-pretty text-brand-nav-idle">{reportTitle(report)}</DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[calc(1rem+var(--safe-bottom))]">
            {short || detailed ? (
              <div className="flex flex-col gap-4">
                {short && <p className="rounded-[10px] bg-brand-row-bg px-4 py-3 text-ui-md text-brand-ink">{short}</p>}
                {detailed && <SummaryText text={detailed} />}
              </div>
            ) : (
              <p className="text-ui text-brand-nav-idle">Сводка документа ещё не готова — проверьте документ заново, чтобы сервер её составил.</p>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
