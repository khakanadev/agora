import { useState } from 'react'
import type { Requisites } from './schema'

const storageKey = 'agora:draft-requisites'

const emptyRequisites: Requisites = { signerPosition: '', signerName: '', executorName: '', executorPhone: '' }

function readRequisites(): Requisites {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (typeof stored !== 'object' || stored === null) return emptyRequisites
    const entries = Object.keys(emptyRequisites).map((key) => {
      const value: unknown = Reflect.get(stored, key)
      return [key, typeof value === 'string' ? value : '']
    })
    return { ...emptyRequisites, ...Object.fromEntries(entries) }
  } catch {
    return emptyRequisites
  }
}

function saveRequisites(requisites: Requisites) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(requisites))
  } catch {
    return
  }
}

export function useRequisites() {
  const [requisites, setRequisites] = useState(readRequisites)

  const update = (key: keyof Requisites, value: string) => {
    const next = { ...requisites, [key]: value }
    setRequisites(next)
    saveRequisites(next)
  }

  return [requisites, update] as const
}
