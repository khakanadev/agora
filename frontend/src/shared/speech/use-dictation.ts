import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { isMaxBuild, requestMicrophone } from '@/shared/platform/platform'

type RecognitionResult = { isFinal: boolean; 0: { transcript: string } }

type RecognitionEvent = { results: ArrayLike<RecognitionResult> }

type Recognition = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: RecognitionEvent) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
}

type RecognitionConstructor = new () => Recognition

declare global {
  interface Window {
    SpeechRecognition?: RecognitionConstructor
    webkitSpeechRecognition?: RecognitionConstructor
  }
}

function recognitionConstructor() {
  return typeof window === 'undefined' ? undefined : (window.SpeechRecognition ?? window.webkitSpeechRecognition)
}

export const isDictationSupported = Boolean(recognitionConstructor())

let activeOwner: symbol | null = null
const listeners = new Set<() => void>()
const setActive = (owner: symbol | null) => {
  activeOwner = owner
  listeners.forEach((listener) => listener())
}
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const errorText: Record<string, string> = {
  'not-allowed': 'Нет доступа к микрофону. Разрешите его в настройках браузера.',
  'service-not-allowed': 'Нет доступа к микрофону. Разрешите его в настройках браузера.',
  'audio-capture': 'Микрофон не найден.',
  network: 'Распознавание речи недоступно без интернета.',
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function joinText(base: string, addition: string) {
  const text = addition.trim()
  if (!text) return base
  const startsSentence = !base.trim() || /[.!?…]\s*$/.test(base)
  const piece = startsSentence ? text.charAt(0).toUpperCase() + text.slice(1) : text
  return base ? `${base}${/\s$/.test(base) ? '' : ' '}${piece}` : piece
}

type DictationOptions = {
  value: string
  onChange: (value: string) => void
}

export type MicrophoneBlock = 'denied' | 'unsupported'

const accessErrors = new Set(['not-allowed', 'service-not-allowed'])

export function useDictation({ value, onChange }: DictationOptions) {
  const [owner] = useState(() => Symbol('dictation'))
  const isListening = useSyncExternalStore(subscribe, () => activeOwner === owner, () => false)
  const [error, setError] = useState<string | null>(null)
  const [blocked, setBlocked] = useState<MicrophoneBlock | null>(null)
  const session = useRef<{ recognition: Recognition; base: string } | null>(null)
  const latest = useRef({ value, onChange })
  useEffect(() => {
    latest.current = { value, onChange }
  })
  const typing = useRef({ target: '', shown: '', frame: 0 })

  const typeTo = (next: string) => {
    const state = typing.current
    state.target = next
    if (prefersReducedMotion()) {
      state.shown = next
      latest.current.onChange(next)
      return
    }
    if (state.frame) return
    const step = () => {
      const { target } = state
      let shown = state.shown
      let common = 0
      while (common < shown.length && common < target.length && shown[common] === target[common]) common += 1
      if (shown.length > common) shown = shown.slice(0, common)
      const remaining = target.length - shown.length
      shown = target.slice(0, shown.length + Math.max(1, Math.ceil(remaining / 10)))
      state.shown = shown
      latest.current.onChange(shown)
      state.frame = shown === target ? 0 : requestAnimationFrame(step)
    }
    state.frame = requestAnimationFrame(step)
  }

  const flush = () => {
    const state = typing.current
    cancelAnimationFrame(state.frame)
    state.frame = 0
    if (state.shown !== state.target) {
      state.shown = state.target
      latest.current.onChange(state.target)
    }
  }

  const stop = () => {
    const current = session.current
    session.current = null
    current?.recognition.stop()
    flush()
    if (activeOwner === owner) setActive(null)
  }

  const listen = (base: string) => {
    const Constructor = recognitionConstructor()
    if (!Constructor) return
    const recognition = new Constructor()
    recognition.lang = 'ru-RU'
    recognition.continuous = false
    recognition.interimResults = true
    session.current = { recognition, base }

    recognition.onresult = (event) => {
      const heard = Array.from(event.results, (result) => result[0].transcript).join(' ')
      typeTo(joinText(base, heard))
    }
    recognition.onerror = (event) => {
      if (event.error === 'no-speech' || event.error === 'aborted') return
      // В MAX доступ уже выдан через мост, значит распознавание речи заблокировано самим клиентом
      if (isMaxBuild && accessErrors.has(event.error)) setBlocked('unsupported')
      else setError(errorText[event.error] ?? 'Не удалось распознать речь.')
      stop()
    }
    recognition.onend = () => {
      if (session.current?.recognition !== recognition) return
      listen(typing.current.target)
    }
    recognition.start()
  }

  const start = async () => {
    if (!isDictationSupported) return
    setError(null)
    setBlocked(null)
    setActive(owner)
    const access = await requestMicrophone('Чтобы надиктовать текст голосом')
    if (activeOwner !== owner) return
    if (access !== 'granted') {
      setActive(null)
      setBlocked(access)
      return
    }
    typing.current = { target: latest.current.value, shown: latest.current.value, frame: 0 }
    listen(latest.current.value)
  }

  useEffect(() => {
    if (!isListening && session.current) {
      const current = session.current
      session.current = null
      current.recognition.stop()
      flush()
    }
  }, [isListening])

  useEffect(
    () => () => {
      session.current?.recognition.abort()
      session.current = null
      cancelAnimationFrame(typing.current.frame)
      if (activeOwner === owner) setActive(null)
    },
    [owner],
  )

  return {
    isListening,
    error,
    blocked,
    clearBlocked: () => setBlocked(null),
    toggle: () => (isListening ? stop() : void start()),
  }
}
