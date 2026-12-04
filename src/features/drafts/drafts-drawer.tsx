import { useMediaQuery } from '@astryxdesign/core/hooks'
import { useQuery } from '@tanstack/react-query'
import { FolderOpen } from 'lucide-react'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { media } from '@/shared/lib/breakpoints'
import { DraftGallery } from './draft-gallery'
import { recentDraftsQuery } from './queries'

type DraftsDrawerProps = {
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onOpenDraft: (id: string) => void
  onStart: () => void
}

export function DraftsButton({ onClick }: { onClick: () => void }) {
  const recent = useQuery(recentDraftsQuery())
  const count = recent.data?.items.length ?? 0

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-11 items-center gap-1.5 self-end rounded-[4px] px-1 text-ui font-semibold text-brand-accent transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-ring lg:h-6"
    >
      <FolderOpen aria-hidden className="size-4" strokeWidth={2} />
      Мои черновики
      {count > 0 && <span className="font-normal text-brand-muted">· {count}</span>}
    </button>
  )
}

export function DraftsDrawer({ isOpen, onOpenChange, onOpenDraft, onStart }: DraftsDrawerProps) {
  const isDesktop = useMediaQuery(media.desktop)

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange} swipeDirection={isDesktop ? 'right' : 'down'} showSwipeHandle={!isDesktop}>
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:40rem] data-[swipe-axis=y]:h-[calc(100dvh-4rem)]">
        <div className="flex min-h-0 flex-1 flex-col">
          <DrawerHeader className="border-b border-brand-divider pb-3 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
            <DrawerTitle className="text-ui font-semibold text-brand-ink">Мои черновики</DrawerTitle>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[calc(1rem+var(--safe-bottom))]">
            {isOpen && <DraftGallery onOpen={onOpenDraft} onStart={onStart} />}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
