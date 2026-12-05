import './index.css'
import '@fontsource-variable/inter'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/app'
import { applyBrandTokens } from '@/app/brand-tokens'
import { watchInstallPrompt } from '@/shared/pwa/install-prompt'

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root is missing')

applyBrandTokens(document.documentElement)
watchInstallPrompt()

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
