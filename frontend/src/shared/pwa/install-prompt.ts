import { useSyncExternalStore } from 'react'
import { isMaxBuild, isStandalone } from '@/shared/platform/platform'

type InstallEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type InstallMode = 'prompt' | 'ios' | null

let deferred: InstallEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

export function watchInstallPrompt() {
  if (isMaxBuild) return
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferred = event as InstallEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    installed = true
    notify()
  })
}

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

function currentMode(): InstallMode {
  if (isMaxBuild || installed || isStandalone()) return null
  if (deferred) return 'prompt'
  return isIos() ? 'ios' : null
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useInstallPrompt() {
  const mode = useSyncExternalStore(subscribe, currentMode, () => null)

  const install = async () => {
    if (!deferred) return
    const event = deferred
    await event.prompt()
    const choice = await event.userChoice
    if (choice.outcome === 'accepted') deferred = null
    notify()
  }

  return { mode, install }
}
