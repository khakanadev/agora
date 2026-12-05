import { useEffect } from 'react'
import { LinkProvider } from '@astryxdesign/core/Link'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useMaxBridge } from '@/shared/platform/use-max-bridge'
import { useServiceWorkerUpdate } from '@/shared/pwa/use-service-worker-update'
import { RouterLink } from '@/shared/ui/router-link'
import { AppHeader } from './app-header'
import { BackendStatusBanner } from './backend-status-banner'
import { BottomNav } from './bottom-nav'

export function RootLayout() {
  const { pathname } = useLocation()
  useServiceWorkerUpdate()
  useMaxBridge()

  useEffect(() => {
    const focusTitle = () => {
      const title = document.querySelector<HTMLElement>('[data-page-title]')
      title?.focus({ preventScroll: true })
      return Boolean(title)
    }
    if (focusTitle()) return
    const observer = new MutationObserver(() => {
      if (focusTitle()) observer.disconnect()
    })
    const main = document.getElementById('content')
    if (main) observer.observe(main, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [pathname])

  return (
    <LinkProvider component={RouterLink}>
      <a
        href="#content"
        className="sr-only z-50 rounded-md bg-background px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Перейти к содержимому
      </a>
      <AppHeader />
      <BackendStatusBanner />
      <main id="content" className="pb-bottom-nav">
        <Outlet />
      </main>
      <BottomNav />
      <ScrollRestoration />
    </LinkProvider>
  )
}
