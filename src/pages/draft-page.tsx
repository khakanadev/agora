import { useToast } from '@astryxdesign/core/Toast'
import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate, useSearchParams } from 'react-router'
import { createDraft, errorMessage, reviseDraft, uploadBasisDocument } from '@/features/drafts/api'
import { basisLimit } from '@/features/drafts/basis'
import { RevisionComposer } from '@/features/drafts/draft-composer'
import { DraftForm, type DraftFieldKey } from '@/features/drafts/draft-form'
import { DraftsButton, DraftsDrawer } from '@/features/drafts/drafts-drawer'
import { DraftPreviews, type PreviewState } from '@/features/drafts/draft-previews'
import { MissingFieldsForm } from '@/features/drafts/missing-fields-form'
import { testRequisites } from '@/features/drafts/dictionaries'
import { draftProfilesQuery, draftQuery, recentDraftsQuery } from '@/features/drafts/queries'
import { draftContentKey, instructionLimits, isDraftType, type Draft, type DraftFields, type DraftRequest, type DraftType } from '@/features/drafts/schema'
import { useDraftProgress } from '@/features/drafts/use-draft-progress'
import type { DocumentPreview } from '@/features/documents/schema'
import { ApiError } from '@/shared/api/http'
import { haptic } from '@/shared/platform/platform'
import { looksLikeNonsense } from '@/shared/text/nonsense'

const partMin = 3

const maxBasisBytes = 50 * 1024 * 1024

const fieldNames: Partial<Record<DraftFieldKey, string>> = {
  title: 'название акта',
  preamble: 'преамбулу',
  body: 'суть документа',
  conclusion: 'заключение',
}

function initialFields(prompt: string | null): DraftFields {
  return { ...testRequisites, title: '', preamble: '', body: prompt ?? '', conclusion: '' }
}

export function DraftPage() {
  const queryClient = useQueryClient()
  const showToast = useToast()
  const isPending = useIsMutating({ mutationKey: ['drafts', 'write'] }) > 0
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [fields, setFields] = useState(() => initialFields(searchParams.get('prompt')))
  const [invalid, setInvalid] = useState<DraftFieldKey[]>([])
  const [subtype, setSubtype] = useState<string | null>(null)
  const [isPanelOpen, setPanelOpen] = useState(true)
  const [instruction, setInstruction] = useState('')
  const [basis, setBasis] = useState<DocumentPreview[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const fieldRefs = useRef<Partial<Record<DraftFieldKey, HTMLTextAreaElement | HTMLInputElement | null>>>({})
  const instructionRef = useRef<HTMLTextAreaElement>(null)
  const typeTriggerRef = useRef<HTMLButtonElement>(null)
  const progress = useDraftProgress(isPending)

  const draftId = searchParams.get('draft')
  const isDraftsOpen = searchParams.has('drafts')
  const typeParam = searchParams.get('type')
  const draft = useQuery({ ...draftQuery(draftId ?? ''), enabled: draftId !== null })
  const profiles = useQuery(draftProfilesQuery())
  const type: DraftType | null = isDraftType(typeParam) ? typeParam : (draft.data?.type ?? null)
  const refreshRecent = () => queryClient.invalidateQueries({ queryKey: recentDraftsQuery().queryKey })

  const generate = useMutation({
    mutationKey: ['drafts', 'write'],
    mutationFn: (input: DraftRequest) => {
      progress.start('Подключаемся…')
      return createDraft(input, progress.update)
    },
    onSuccess: (created) => {
      haptic('success')
      queryClient.setQueryData(draftQuery(created.id).queryKey, created)
      void refreshRecent()
      if (!mounted.current) return
      setFields((current) => ({ ...current, title: '', preamble: '', body: '', conclusion: '' }))
      setSubtype(null)
      setBasis([])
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
    mutationFn: ({ id, text }: { id: string; text: string }) => reviseDraft(id, text, progress.update),
    onSuccess: (updated) => {
      haptic('success')
      const previous = queryClient.getQueryData<Draft>(draftQuery(updated.id).queryKey)
      queryClient.setQueryData(draftQuery(updated.id).queryKey, updated)
      void refreshRecent()
      setInstruction('')
      if (previous && draftContentKey(previous) === draftContentKey(updated)) {
        setNotice('Сервер сохранил новую версию, но текст проекта не изменился. Переформулируйте правку.')
        return
      }
      setNotice(null)
      showToast({ uniqueID: `draft-revised-${updated.id}-${updated.version}`, body: `Версия ${updated.version} сохранена` })
    },
  })

  const toggleBasis = (document: DocumentPreview) => {
    setNotice(null)
    setBasis((current) =>
      current.some((item) => item.id === document.id)
        ? current.filter((item) => item.id !== document.id)
        : current.length < basisLimit
          ? [...current, document]
          : current,
    )
  }

  const basisUpload = useMutation({
    mutationKey: ['documents', 'upload'],
    mutationFn: uploadBasisDocument,
    onSuccess: (document) => {
      void queryClient.invalidateQueries({ queryKey: ['documents'] })
      if (!mounted.current) return
      setNotice(null)
      setBasis((current) => (current.some((item) => item.id === document.id) || current.length >= basisLimit ? current : [...current, document]))
    },
    onError: (error) => setNotice(errorMessage(error, 'Не удалось загрузить документ')),
  })

  const uploadBasis = (file: File) => {
    if (!/\.(pdf|docx|txt|md)$/i.test(file.name) || file.size === 0) {
      setNotice('Выберите непустой PDF, DOCX, TXT или MD')
      return
    }
    if (file.size > maxBasisBytes) {
      setNotice('Файл больше 50 МБ')
      return
    }
    basisUpload.mutate(file)
  }

  const changeType = (next: DraftType) => {
    if (isPending) return
    if (next !== type) setSubtype(null)
    setNotice(null)
    setSearchParams(
      (params) => {
        params.set('type', next)
        return params
      },
      { replace: true },
    )
  }

  const changePanelOpen = (isOpen: boolean) => setPanelOpen(isOpen)

  const changeFields = (next: Partial<DraftFields>) => {
    setNotice(null)
    setInvalid((current) => current.filter((key) => !(key in next)))
    setFields((current) => ({ ...current, ...next }))
  }

  const submitCreate = () => {
    const missing = (['title', 'preamble', 'body', 'conclusion'] as const).filter((key) =>
      key === 'title' ? fields.title.trim() === '' : fields[key].trim().length < partMin,
    )
    if (!type || missing.length > 0) {
      setInvalid(missing)
      const names = [...(type ? [] : ['тип акта']), ...missing.map((key) => fieldNames[key])]
      setNotice(`Заполните ${names.join(', ')}. Преамбула, суть и заключение — не короче ${partMin} символов.`)
      if (!isPanelOpen && (!type || missing.includes('title'))) flushSync(() => changePanelOpen(true))
      if (!type) typeTriggerRef.current?.focus()
      else if (missing[0]) fieldRefs.current[missing[0]]?.focus()
      return
    }
    const nonsense = (['title', 'preamble', 'body', 'conclusion'] as const).filter((key) => looksLikeNonsense(fields[key]))
    const [firstNonsense] = nonsense
    if (firstNonsense) {
      setInvalid(nonsense)
      setNotice(`Перепишите ${nonsense.map((key) => fieldNames[key]).join(', ')}: текст похож на случайный набор букв.`)
      if (!isPanelOpen && nonsense.includes('title')) flushSync(() => changePanelOpen(true))
      fieldRefs.current[firstNonsense]?.focus()
      return
    }
    generate.mutate({ type, subtype, fields, basisIds: basis.map((document) => document.id) })
  }

  const submitRevision = () => {
    if (!draftId) return
    if (instruction.trim().length < instructionLimits.min) {
      setNotice('Опишите, что изменить в черновике')
      instructionRef.current?.focus()
      return
    }
    if (looksLikeNonsense(instruction)) {
      setNotice('Текст похож на случайный набор букв. Опишите, что изменить в черновике')
      instructionRef.current?.focus()
      return
    }
    progress.start('Подключаемся…')
    revise.mutate({ id: draftId, text: instruction })
  }

  const showDrafts = () =>
    setSearchParams((params) => {
      params.set('drafts', '')
      return params
    })

  const hideDrafts = () => {
    if (isDraftsOpen) navigate(-1)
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
      params.delete('drafts')
      return params
    }, { replace: isDraftsOpen })
  }

  const revisionNotice =
    notice ?? (revise.isError ? `Не удалось доработать: ${errorMessage(revise.error, 'проверьте подключение и попробуйте ещё раз.')}` : null)

  const previewState = (): PreviewState => {
    if (generate.isPending) return { kind: 'loading', label: progress.label('Генерируем проект') }
    if (generate.isError) {
      return {
        kind: 'error',
        title: 'Не удалось сгенерировать проект',
        message: errorMessage(generate.error, 'Проверьте подключение и попробуйте ещё раз.'),
        action: { label: 'Повторить', onClick: () => generate.variables && generate.mutate(generate.variables) },
      }
    }
    if (draft.error instanceof ApiError && draft.error.status === 404) {
      return {
        kind: 'error',
        title: 'Проект не найден',
        message: 'Возможно, его удалили. Сгенерируйте новый.',
        action: { label: 'Создать новый', onClick: () => openDraft(null) },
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
    if (!draftId || !draft.data) return { kind: 'loading', label: 'Загружаем проект' }
    const current = draft.data
    return {
      kind: 'ready',
      draft: current,
      profile: profiles.data?.find((profile) => profile.type === current.type),
      pendingLabel: revise.isPending ? progress.label('Дорабатываем проект') : null,
    }
  }

  const hasPreview = draftId !== null || generate.isPending || generate.isError
  const questionsDraft = draftId && draft.data && draft.data.missingFields.length > 0 ? draft.data : null

  return (
    <div className="mx-auto flex w-full max-w-[1366px] flex-col gap-8 px-4 pb-10 lg:px-16">
      <h1 className="sr-only" tabIndex={-1} data-page-title>
        Генерация черновика
      </h1>

      {draftId ? (
        <RevisionComposer
          toolbar={<DraftsButton onClick={showDrafts} />}
          instruction={instruction}
          onInstructionChange={(value) => {
            setNotice(null)
            setInstruction(value)
          }}
          notice={revisionNotice}
          isPending={isPending}
          isUnavailable={!draft.data}
          onSubmit={submitRevision}
          onStartOver={() => openDraft(null)}
          inputRef={instructionRef}
        />
      ) : (
        <DraftForm
          toolbar={<DraftsButton onClick={showDrafts} />}
          isPanelOpen={isPanelOpen}
          onPanelOpenChange={changePanelOpen}
          type={type}
          onTypeChange={changeType}
          fields={fields}
          onFieldsChange={changeFields}
          subtype={subtype}
          onSubtypeChange={setSubtype}
          basis={basis}
          onBasisToggle={toggleBasis}
          onBasisUpload={uploadBasis}
          isBasisUploading={basisUpload.isPending}
          isPending={isPending}
          progress={`Генерация документа · ${progress.percent}%`}
          notice={notice}
          invalid={invalid}
          onSubmit={submitCreate}
          fieldRefs={fieldRefs}
          typeTriggerRef={typeTriggerRef}
        />
      )}

      {questionsDraft && <MissingFieldsForm key={questionsDraft.id} draft={questionsDraft} />}

      {hasPreview && <DraftPreviews state={previewState()} />}

      <DraftsDrawer
        isOpen={isDraftsOpen}
        onOpenChange={(isOpen) => (isOpen ? showDrafts() : hideDrafts())}
        onOpenDraft={openDraft}
        onStart={() => {
          hideDrafts()
          fieldRefs.current.preamble?.focus()
        }}
      />
    </div>
  )
}
