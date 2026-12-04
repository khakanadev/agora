import type { ReactNode } from 'react'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './query-client'
import { theme } from './theme'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Theme theme={theme} mode="light">
      <LayerProvider inset={{ blockEnd: 'var(--bottom-nav-height)' }}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </LayerProvider>
    </Theme>
  )
}
