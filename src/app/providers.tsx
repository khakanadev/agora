import type { ReactNode } from 'react'
import { LayerProvider } from '@astryxdesign/core/Layer'
import { Theme } from '@astryxdesign/core/theme'
import { QueryClientProvider } from '@tanstack/react-query'
import { defaultThemeSlug, themeModes, themes } from '../astryx-themes'
import { queryClient } from './query-client'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Theme theme={themes[defaultThemeSlug]} mode={themeModes[defaultThemeSlug] ?? 'system'}>
      <LayerProvider inset={{ blockEnd: 'var(--bottom-nav-height)' }}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </LayerProvider>
    </Theme>
  )
}
