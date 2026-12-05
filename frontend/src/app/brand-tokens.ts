import { brand } from '@/config/brand'

export function applyBrandTokens(root: HTMLElement) {
  for (const [name, value] of Object.entries(brand.palette)) {
    root.style.setProperty(`--brand-${name}`, value)
  }
}
