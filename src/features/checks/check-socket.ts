import { env } from '@/shared/config/env'
import { checkEventSchema, checkReportSchema, type CheckReport } from './schema'

export type CheckProgress =
  | { phase: 'upload'; loaded: number; total: number }
  | { phase: 'stage'; stage: string; percent: number; message: string }
  | { phase: 'waiting' }

export class CheckError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CheckError'
  }
}

function socketUrl(filename: string) {
  const url = new URL('/api/v1/checks/ws', env.VITE_WS_URL ?? window.location.href)
  if (url.protocol === 'http:') url.protocol = 'ws:'
  if (url.protocol === 'https:') url.protocol = 'wss:'
  url.searchParams.set('filename', filename)
  return url
}

function parseJson(data: unknown) {
  if (typeof data !== 'string') return null
  try {
    return JSON.parse(data)
  } catch {
    return null
  }
}

type ProgressHandler = (progress: CheckProgress) => void

class SocketUnavailable extends Error {}

export async function runCheck(file: File, onProgress: ProgressHandler, signal: AbortSignal) {
  signal.throwIfAborted()
  try {
    return await runOverSocket(file, onProgress, signal)
  } catch (error) {
    if (!(error instanceof SocketUnavailable)) throw error
    signal.throwIfAborted()
    return runOverHttp(file, onProgress, signal)
  }
}

function runOverHttp(file: File, onProgress: ProgressHandler, signal: AbortSignal) {
  return new Promise<CheckReport>((resolve, reject) => {
    const request = new XMLHttpRequest()
    const body = new FormData()
    body.append('file', file)

    const abort = () => request.abort()
    signal.addEventListener('abort', abort)
    const done = () => signal.removeEventListener('abort', abort)

    request.upload.addEventListener('progress', (event) => {
      onProgress({ phase: 'upload', loaded: event.loaded, total: event.lengthComputable ? event.total : file.size })
    })
    request.upload.addEventListener('load', () => onProgress({ phase: 'waiting' }))

    request.addEventListener('load', () => {
      done()
      const payload = parseJson(request.responseText)
      if (request.status >= 200 && request.status < 300) {
        const report = checkReportSchema.safeParse(payload)
        return report.success ? resolve(report.data) : reject(new CheckError('Сервер прислал непонятный ответ'))
      }
      const message = payload && typeof payload === 'object' && 'message' in payload ? String(payload.message) : null
      reject(new CheckError(message ?? 'Не удалось проверить файл'))
    })
    request.addEventListener('error', () => {
      done()
      reject(new CheckError('Нет связи с сервером проверки'))
    })
    request.addEventListener('abort', () => {
      done()
      reject(new DOMException('Проверка отменена', 'AbortError'))
    })

    request.timeout = 300_000
    request.addEventListener('timeout', () => {
      done()
      reject(new CheckError('Сервер не завершил проверку за 5 минут. Проверьте историю перед повтором.'))
    })
    request.open('POST', new URL('/api/v1/checks', env.VITE_API_URL ?? window.location.origin))
    request.send(body)
  })
}

function runOverSocket(file: File, onProgress: ProgressHandler, signal: AbortSignal) {
  return new Promise<CheckReport>((resolve, reject) => {
    const socket = new WebSocket(socketUrl(file.name))
    socket.binaryType = 'arraybuffer'
    let settled = false
    let isOpen = false
    let frame = 0

    const finish = (action: () => void) => {
      if (settled) return
      settled = true
      cancelAnimationFrame(frame)
      clearTimeout(timeout)
      signal.removeEventListener('abort', abort)
      action()
      if (socket.readyState === WebSocket.CONNECTING || socket.readyState === WebSocket.OPEN) socket.close()
    }

    const timeout = window.setTimeout(() => finish(() => reject(new CheckError('Сервер не завершил проверку за 5 минут. Проверьте историю перед повтором.'))), 300_000)
    const abort = () => finish(() => reject(new DOMException('Проверка отменена', 'AbortError')))
    signal.addEventListener('abort', abort)

    const trackUpload = () => {
      onProgress({ phase: 'upload', loaded: file.size - socket.bufferedAmount, total: file.size })
      if (socket.bufferedAmount > 0 && !settled) frame = requestAnimationFrame(trackUpload)
    }

    socket.addEventListener('open', async () => {
      isOpen = true
      try {
        const data = await file.arrayBuffer()
        if (settled) return
        socket.send(data)
        trackUpload()
      } catch {
        finish(() => reject(new CheckError('Не удалось прочитать файл. Выберите его заново.')))
      }
    })

    socket.addEventListener('message', (message) => {
      const parsed = checkEventSchema.safeParse(parseJson(message.data))
      if (!parsed.success) return finish(() => reject(new CheckError('Сервер прислал непонятный ответ')))
      const event = parsed.data
      if (event.error) return finish(() => reject(new CheckError(event.error ?? 'Ошибка проверки')))
      if (event.report) {
        const report = event.report
        return finish(() => resolve(report))
      }
      onProgress({ phase: 'stage', stage: event.stage, percent: event.percent, message: event.message })
    })

    const unavailable = () => new SocketUnavailable()
    socket.addEventListener('error', () =>
      finish(() => reject(isOpen ? new CheckError('Нет связи с сервером проверки') : unavailable())),
    )
    socket.addEventListener('close', () =>
      finish(() => reject(isOpen ? new CheckError('Соединение прервалось до конца проверки') : unavailable())),
    )
  })
}
