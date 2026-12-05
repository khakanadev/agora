import { readFileSync } from 'node:fs'
import { request } from 'node:https'
import { rootCertificates } from 'node:tls'

const apiHost = 'platform-api2.max.ru'
const replyCooldownMs = 60_000
const retryDelayMs = 5_000

const token = process.env.MAX_BOT_TOKEN
if (!token) {
  console.error('Нет MAX_BOT_TOKEN в bot/.env')
  process.exit(1)
}

// API MAX подписан сертификатом Минцифры, которого нет в стандартном наборе Node
const ca = [...rootCertificates, readFileSync(new URL('./certs/russian-trusted-ca.pem', import.meta.url), 'utf8')]

const replyText = [
  'Здравствуйте! В чате я не отвечаю — вся работа в мини-приложении agora.:',
  '',
  '• генерация проектов нормативных актов',
  '• проверка документов',
  '• новые акты Калининградской области',
  '',
  'Откройте его кнопкой ниже.',
].join('\n')

function api(method, path, body) {
  const payload = body === undefined ? undefined : JSON.stringify(body)
  return new Promise((resolve, reject) => {
    const req = request(
      {
        host: apiHost,
        path,
        method,
        ca,
        timeout: 100_000,
        headers: {
          Authorization: token,
          ...(payload && { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }),
        },
      },
      (res) => {
        let data = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => (data += chunk))
        res.on('end', () => {
          let json
          try {
            json = data ? JSON.parse(data) : {}
          } catch {
            reject(new Error(`HTTP ${res.statusCode}: ответ не JSON`))
            return
          }
          if (res.statusCode && res.statusCode >= 400) {
            reject(Object.assign(new Error(json.message ?? `HTTP ${res.statusCode}`), { status: res.statusCode }))
          } else {
            resolve(json)
          }
        })
      },
    )
    req.on('timeout', () => req.destroy(new Error('Таймаут запроса')))
    req.on('error', reject)
    req.end(payload)
  })
}

const lastReplyAt = new Map()

function shouldReply(userId) {
  const now = Date.now()
  const last = lastReplyAt.get(userId)
  if (last !== undefined && now - last < replyCooldownMs) return false
  lastReplyAt.set(userId, now)
  for (const [id, at] of lastReplyAt) {
    if (now - at >= replyCooldownMs) lastReplyAt.delete(id)
  }
  return true
}

function dialogUserId(update) {
  if (update.update_type === 'bot_started') return update.user?.user_id
  if (update.update_type !== 'message_created') return undefined
  const { sender, recipient } = update.message ?? {}
  if (recipient?.chat_type !== 'dialog' || !sender || sender.is_bot) return undefined
  return sender.user_id
}

async function reply(userId, bot) {
  await api('POST', `/messages?user_id=${userId}`, {
    text: replyText,
    attachments: [
      {
        type: 'inline_keyboard',
        payload: {
          buttons: [[{ type: 'open_app', text: 'Открыть agora.', web_app: bot.username, contact_id: bot.user_id }]],
        },
      },
    ],
  })
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function main() {
  const bot = await api('GET', '/me')
  await api('PATCH', '/me/commands', {
    commands: [{ name: 'start', description: 'Открыть мини-приложение agora.' }],
  })
  console.log(`Бот @${bot.username} запущен`)

  const startedAt = Date.now()
  let marker
  for (;;) {
    try {
      const query = new URLSearchParams({ timeout: '30', types: 'message_created,bot_started' })
      if (marker !== undefined) query.set('marker', String(marker))
      const { updates = [], marker: next } = await api('GET', `/updates?${query}`)
      if (next !== undefined && next !== null) marker = next

      for (const update of updates) {
        if (update.timestamp < startedAt) continue
        const userId = dialogUserId(update)
        if (userId === undefined || !shouldReply(userId)) continue
        try {
          await reply(userId, bot)
          console.log(`Ответ отправлен пользователю ${userId}`)
        } catch (error) {
          console.error(`Не удалось ответить ${userId}: ${error.message}`)
        }
      }
    } catch (error) {
      if (error.status === 401) {
        console.error('Токен бота недействителен')
        process.exit(1)
      }
      console.error(`Ошибка получения обновлений: ${error.message}`)
      await wait(retryDelayMs)
    }
  }
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
