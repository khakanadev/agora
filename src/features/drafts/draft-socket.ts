import { z } from 'zod'
import { env } from '@/shared/config/env'
import { draftSchema, type Draft } from './schema'

const eventSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('generation_started'), mode: z.string() }),
  z.object({ type: z.literal('generation_progress'), stage: z.string(), percent: z.number().min(0).max(100), message: z.string() }),
  z.object({ type: z.literal('generation_done'), draft: draftSchema }),
  z.object({ type: z.literal('generation_error'), message: z.string() }),
  z.object({ type: z.literal('pong') }),
])

export type DraftProgress = { message: string; percent: number }

export type DraftProgressHandler = (progress: DraftProgress) => void

export function runDraft(message: unknown, onProgress?: DraftProgressHandler) {
  return new Promise<Draft>((resolve, reject) => {
    const url = new URL('/api/v1/drafts/ws', env.VITE_WS_URL ?? window.location.href)
    url.protocol = url.protocol === 'https:' || url.protocol === 'wss:' ? 'wss:' : 'ws:'
    const socket = new WebSocket(url)
    let settled = false
    const finish = (action: () => void) => {
      if (settled) return
      settled = true
      clearTimeout(timeout)
      action()
      socket.close()
    }
    const fail = (text: string) => finish(() => reject(new Error(text)))
    const timeout = window.setTimeout(() => fail('Сервер не завершил генерацию за 5 минут. Проверьте последние черновики перед повтором.'), 300_000)
    socket.onopen = () => socket.send(JSON.stringify(message))
    socket.onmessage = ({ data }) => {
      try {
        const event = eventSchema.parse(JSON.parse(data))
        if (event.type === 'generation_done') finish(() => resolve(event.draft))
        else if (event.type === 'generation_error') fail(event.message)
        else if (event.type === 'generation_progress') onProgress?.({ message: event.message, percent: event.percent })
      } catch {
        fail('Сервер прислал непонятный ответ')
      }
    }
    socket.onerror = () => fail('Нет связи с сервером генерации')
    socket.onclose = () => fail('Соединение прервалось. Проверьте последние черновики перед повтором.')
  })
}
