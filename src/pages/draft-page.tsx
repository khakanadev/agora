import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { createDraft, errorMessage, improvePrompt, uploadExample, reviseDraft } from '@/features/drafts/api'
import { DraftComposer } from '@/features/drafts/draft-composer'
import { DraftPreviews, type PreviewState } from '@/features/drafts/draft-previews'
import { draftProfilesQuery, draftQuery, recentDraftsQuery } from '@/features/drafts/queries'
import { useRequisites } from '@/features/drafts/requisites'
import { instructionLimits, isDraftType, promptLimits, type DraftRequest, type DraftType } from '@/features/drafts/schema'
import { TemplatePanel } from '@/features/drafts/template-panel'
import { ApiError } from '@/shared/api/http'

export function DraftPage() {
  const queryClient = useQueryClient()
  const isPending = useIsMutating({ mutationKey: ['drafts', 'write'] }) > 0
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])
  const [searchParams, setSearchParams] = useSearchParams()
  const [prompt, setPrompt] = useState(() => searchParams.get('prompt') ?? '')
  const [instruction, setInstruction] = useState('')
  const [progress, setProgress] = useState('')
  const [example, setExample] = useState<{ filename: string; text: string } | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [requisites, setRequisite] = useRequisites()
  const promptRef = useRef<HTMLTextAreaElement>(null)
  const typeTriggerRef = useRef<HTMLButtonElement>(null)

  const draftId = searchParams.get('draft')
  const typeParam = searchParams.get('type')
  const draft = useQuery({ ...draftQuery(draftId ?? ''), enabled: draftId !== null })
  const profiles = useQuery(draftProfilesQuery())
  const type: DraftType | null = isDraftType(typeParam) ? typeParam : (draft.data?.type ?? null)
  const mode = draftId !== null ? 'revise' : 'create'
  const refreshRecent = () => queryClient.invalidateQueries({ queryKey: recentDraftsQuery().queryKey })

  const generate = useMutation({
    mutationKey: ['drafts', 'write'],
    mutationFn: (input: DraftRequest) => {
      setProgress('Подключаемся…')
      return createDraft(input, setProgress)
    },
    onSuccess: (created) => {
      queryClient.setQueryData(draftQuery(created.id).queryKey, created)
      void refreshRecent()
      if (!mounted.current) return
      setPrompt('')
      setSearchParams((params) => {
        params.set('draft', created.id)
        if (created.type) params.set('type', created.type)
        params.delete('prompt')
        return params
      })
    },
  })

  const revise = useMutation({
    mutationKey: ['drafts', 'write'],
    mutationFn: ({ id, text }: { id: string; text: string }) => reviseDraft(id, text, setProgress),
    onSuccess: (updated) => {
      queryClient.setQueryData(draftQuery(updated.id).queryKey, updated)
      void refreshRecent()
      setInstruction('')
    },
  })

  const exampleUpload = useMutation({
    mutationKey: ['drafts', 'write'],
    mutationFn: uploadExample,
    onSuccess: (value) => {
      setExample(value)
      setNotice(null)
    },
    onError: (error) => setNotice(errorMessage(error, 'Не удалось загрузить пример')),
  })
  const improve = useMutation({
    mutationKey: ['drafts', 'write'],
    mutationFn: () => {
      if (!type) throw new Error('Выберите тип документа')
      return improvePrompt(type, prompt)
    },
    onSuccess: (value) => {
      setPrompt(value.prompt)
      setNotice(null)
    },
    onError: (error) => setNotice(errorMessage(error, 'Не удалось улучшить запрос')),
  })

  const changeType = (next: DraftType) => {
    if (isPending) return
    setNotice(null)
    setSearchParams(
      (params) => {
        params.set('type', next)
        return params
      },
      { replace: true },
    )
  }

  const changePrompt = (next: string) => {
    setNotice(null)
    if (mode === 'revise') setInstruction(next)
    else setPrompt(next)
  }

  const submitRevision = (id: string) => {
    if (instruction.trim().length < instructionLimits.min) {
      setNotice('Опишите, что изменить в черновике')
      promptRef.current?.focus()
      return
    }
    setProgress('Подключаемся…')
    revise.mutate({ id, text: instruction })
  }

  const submit = () => {
    if (isPending) return
    if (mode === 'revise' && draftId) {
      submitRevision(draftId)
      return
    }
    if (!type) {
      setNotice('Выберите тип документа')
      typeTriggerRef.current?.focus()
      return
    }
    if (prompt.trim().length < promptLimits.min) {
      setNotice(`Опишите задачу подробнее — хотя бы ${promptLimits.min} символов`)
      promptRef.current?.focus()
      return
    }
    const request: DraftRequest = { type, prompt, requisites, exampleText: example?.text }
    generate.mutate(request)
  }

  const openDraft = (id: string | null) => {
    if (isPending) return
    generate.reset()
    revise.reset()
    setNotice(null)
    setInstruction('')
    setSearchParams((params) => {
      if (id) {
        params.set('draft', id)
        params.delete('type')
      } else params.delete('draft')
      params.delete('prompt')
      return params
    })
  }

  const startOver = () => {
    setPrompt('')
    setExample(null)
    openDraft(null)
    promptRef.current?.focus()
  }

  const composerNotice =
    notice ?? (revise.isError ? `Не удалось доработать: ${errorMessage(revise.error, 'проверьте подключение и попробуйте ещё раз.')}` : null)

  const previewState = (): PreviewState => {
    if (generate.isPending) return { kind: 'loading', label: progress || 'Генерируем проект — обычно это занимает до минуты' }
    if (generate.isError) {
      return {
        kind: 'error',
        title: 'Не удалось сгенерировать проект',
        message: errorMessage(generate.error, 'Проверьте подключение и попробуйте ещё раз.'),
        action: { label: 'Повторить', onClick: () => generate.variables && generate.mutate(generate.variables) },
      }
    }
    if (!draftId) return { kind: 'empty', onStart: () => promptRef.current?.focus() }
    if (draft.error instanceof ApiError && draft.error.status === 404) {
      return {
        kind: 'error',
        title: 'Проект не найден',
        message: 'Возможно, его удалили. Сгенерируйте новый.',
        action: { label: 'Создать новый', onClick: startOver },
      }
    }
    if (draft.isError) {
      return {
        kind: 'error',
        title: 'Не удалось загрузить проект',
        message: errorMessage(draft.error, 'Проверьте подключение и попробуйте ещё раз.'),
        action: { label: 'Повторить', onClick: () => draft.refetch() },
      }
    }
    if (!draft.data) return { kind: 'loading', label: 'Загружаем проект' }
    const current = draft.data
    return {
      kind: 'ready',
      draft: current,
      profile: profiles.data?.find((profile) => profile.type === current.type),
      pendingLabel: revise.isPending ? progress || 'Дорабатываем проект — обычно это занимает до минуты' : null,
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1366px] px-4 pb-10 lg:px-16">
      <h1 className="sr-only" tabIndex={-1} data-page-title>
        Генерация черновика
      </h1>

      <div className="mt-3 grid gap-5 lg:mt-5 lg:grid-cols-[295px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-y-0">
        <div className="lg:col-start-2 lg:row-start-1">
          <DraftComposer
            type={type}
            onTypeChange={changeType}
            prompt={mode === 'revise' ? instruction : prompt}
            onPromptChange={changePrompt}
            notice={composerNotice}
            mode={mode}
            isPending={isPending}
            isUnavailable={draftId !== null && !draft.data}
            exampleName={example?.filename}
            onRemoveExample={() => setExample(null)}
            onExample={(file) => {
              if (!/\.(pdf|docx|txt|md)$/i.test(file.name) || file.size === 0 || file.size > 50 * 1024 * 1024) {
                setNotice('Выберите непустой PDF, DOCX, TXT или MD до 50 МБ')
                return
              }
              exampleUpload.mutate(file)
            }}
            onImprove={() => improve.mutate()}
            onSubmit={submit}
            onStartOver={startOver}
            promptRef={promptRef}
            typeTriggerRef={typeTriggerRef}
          />
        </div>
        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <TemplatePanel
            type={type}
            onTypeChange={changeType}
            draft={draft.data}
            requisites={requisites}
            onRequisiteChange={setRequisite}
            recent={draftId ? null : { onOpen: openDraft, onStart: () => promptRef.current?.focus() }}
          />
        </div>
        <div className="lg:col-start-2 lg:row-start-2 lg:mt-5">
          <DraftPreviews state={previewState()} />
        </div>
      </div>
    </div>
  )
}
