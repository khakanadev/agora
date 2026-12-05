type HapticImpact = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'
type HapticNotice = 'error' | 'success' | 'warning'

export type MaxWebApp = {
  initData: string
  platform: 'ios' | 'android' | 'desktop' | 'web'
  BackButton: {
    show: () => void
    hide: () => void
    onClick: (callback: () => void) => void
    offClick: (callback: () => void) => void
  }
  HapticFeedback: {
    impactOccurred: (style: HapticImpact) => void
    notificationOccurred: (type: HapticNotice) => void
  }
  PermissionsManager?: {
    isInited: boolean
    init: () => Promise<unknown>
    requestAccess: (permissions: string[], reason: string) => Promise<unknown>
  }
  openMaxSettings?: () => void
  openSystemSettings?: () => void
  openLink: (url: string) => void
  downloadFile: (url: string, fileName: string) => Promise<{ status: 'downloading' | 'cancelled' }>
}

declare global {
  interface Window {
    WebApp?: MaxWebApp
  }
}

export const isMaxBuild = import.meta.env.MODE === 'max'

export function maxApp() {
  const app = isMaxBuild ? window.WebApp : undefined
  return app?.initData ? app : null
}
