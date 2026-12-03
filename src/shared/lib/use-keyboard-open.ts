import { useSyncExternalStore } from 'react'

const coarsePointer = '(pointer: coarse)'

function isEditable(element: Element | null) {
  if (!(element instanceof HTMLElement)) return false
  if (element.isContentEditable) return true
  if (element instanceof HTMLTextAreaElement) return !element.readOnly
  if (element instanceof HTMLInputElement) {
    return !element.readOnly && !['button', 'checkbox', 'radio', 'range', 'submit', 'reset', 'file', 'color'].includes(element.type)
  }
  return false
}

function subscribe(listener: () => void) {
  document.addEventListener('focusin', listener)
  document.addEventListener('focusout', listener)
  return () => {
    document.removeEventListener('focusin', listener)
    document.removeEventListener('focusout', listener)
  }
}

function getSnapshot() {
  return window.matchMedia(coarsePointer).matches && isEditable(document.activeElement)
}

export function useKeyboardOpen() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
