import { env } from '@/shared/config/env'
import { isMaxBuild, maxApp } from './max-bridge'

export { isMaxBuild }

export function isStandalone() {
  const iosStandalone = 'standalone' in navigator && navigator.standalone === true
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches
}

export const canPrint = !isMaxBuild

export function openExternal(url: string) {
  const app = maxApp()
  if (app) app.openLink(url)
  else window.open(url, '_blank', 'noopener,noreferrer')
}

export function isTouchDevice() {
  return window.matchMedia('(pointer: coarse)').matches
}

function clickLink(href: string, fileName: string) {
  const link = document.createElement('a')
  link.href = href
  link.download = fileName
  link.rel = 'noopener'
  document.body.append(link)
  link.click()
  link.remove()
}

export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  clickLink(url, fileName)
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

export function downloadFromApi(path: string, fileName: string) {
  const url = new URL(path, env.VITE_API_URL ?? window.location.origin)
  const app = maxApp()
  if (app && url.protocol === 'https:') {
    void app.downloadFile(url.toString(), fileName)
    return
  }
  if (isTouchDevice()) {
    clickLink(url.toString(), fileName)
    return
  }
  void fetch(url)
    .then((response) => (response.ok ? response.blob() : Promise.reject(new Error(String(response.status)))))
    .then((blob) => saveBlob(blob, fileName))
    .catch(() => clickLink(url.toString(), fileName))
}

export function haptic(kind: 'success' | 'error' | 'tap') {
  const app = maxApp()
  if (!app) return
  if (kind === 'tap') app.HapticFeedback.impactOccurred('light')
  else app.HapticFeedback.notificationOccurred(kind)
}

export type MicrophoneAccess = 'granted' | 'denied' | 'unsupported'

export function maxPlatform() {
  return maxApp()?.platform ?? null
}

// MAX выдаёт микрофон мини-приложению только через свой PermissionsManager и пока только на Android и в веб-клиенте
export async function requestMicrophone(reason: string): Promise<MicrophoneAccess> {
  const app = maxApp()
  if (!app) return 'granted'
  const permissions = app.PermissionsManager
  if (app.platform === 'ios' || app.platform === 'desktop' || !permissions) return 'unsupported'
  try {
    if (!permissions.isInited) await permissions.init()
    await permissions.requestAccess(['mic'], reason)
  } catch {
    return 'denied'
  }
  if (!navigator.mediaDevices?.getUserMedia) return 'unsupported'
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    stream.getTracks().forEach((track) => track.stop())
    return 'granted'
  } catch {
    return 'denied'
  }
}

export function openMaxSettings() {
  maxApp()?.openMaxSettings?.()
}

export function openSystemSettings() {
  maxApp()?.openSystemSettings?.()
}

export const canOpenMaxSettings = () => Boolean(maxApp()?.openMaxSettings)
export const canOpenSystemSettings = () => Boolean(maxApp()?.openSystemSettings)
