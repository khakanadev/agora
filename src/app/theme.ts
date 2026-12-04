import { defineTheme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral'
import { brand } from '@/config/brand'

const fallbacks = 'system-ui, sans-serif'
const { palette } = brand

export const theme = defineTheme({
  name: 'agora',
  extends: neutralTheme,
  typography: {
    body: { family: brand.font, fallbacks },
    heading: { family: brand.font, fallbacks },
  },
  tokens: {
    '--color-accent': palette.accent,
    '--color-accent-muted': palette['accent-muted'],
    '--color-text-accent': palette['accent-text'],
    '--color-icon-accent': palette['accent-text'],
    '--color-on-accent': '#ffffff',
    '--focus-outline-color': palette.accent,
    '--color-background-body': palette['page-bg'],
    '--color-text-primary': palette.ink,
    '--color-background-muted': palette['surface-muted'],
  },
})
