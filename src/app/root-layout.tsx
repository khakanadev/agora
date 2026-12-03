import { Outlet, ScrollRestoration } from 'react-router'
import { useServiceWorkerUpdate } from '@/shared/pwa/use-service-worker-update'

export function RootLayout() {
  useServiceWorkerUpdate()

  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}
