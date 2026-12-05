import { Skeleton } from '@astryxdesign/core/Skeleton'
import { useToast } from '@astryxdesign/core/Toast'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Copy, LoaderCircle, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { cn } from '@/lib/utils'
import { DictationButton } from '@/shared/speech/dictation-button'
import { errorMessage } from './api'
import {
  generatePressRelease,
  latestRelease,
  pressInstructionMax,
  pressReleasesQuery,
  releaseText,
  type PressRelease,
  type PressTone,
} from './press-release'
import type { Draft } from './schema'
import { ToneSwitch } from './tone-switch'
import { useDraftProgress } from './use-draft-progress'

type PressReleaseSheetProps = {
  draft: Draft
  isDraftBusy: boolean
}

export function PressReleaseSheet({ draft, isDraftBusy }: PressReleaseSheetProps) {
  const queryClient = useQueryClient()
  const [tone, setTone] = useState<PressTone>('official')
  const [instruction, setInstruction] = useState('')
  const releases = useQuery(pressReleasesQuery(draft.id))
  const queryKey = pressReleasesQuery(draft.id).queryKey

  const generate = useMutation({
    mutationFn: (input: { tone: PressTone; instruction: string }) => generatePressRelease(draft.id, input.tone, input.instruction),
    onSuccess: (release) => queryClient.setQueryData(queryKey, (current) => [release, ...(current ?? [])]),
  })
  const progress = useDraftProgress(generate.isPending)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (generate.isPending || isDraftBusy) return
    progress.start('Готовим релиз')
    generate.mutate({ tone, instruction })
  }

  const release = latestRelease(releases.data ?? [], tone)

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={submit} className="flex flex-col gap-2.5">
        <ToneSwitch value={tone} onChange={setTone} />
        <span className="group relative block">
          <textarea
            value={instruction}
            maxLength={pressInstructionMax}
            disabled={generate.isPending}
            onChange={(event) => setInstruction(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey) || event.nativeEvent.isComposing) return
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }}
            placeholder={tone === 'social' ? 'Пожелания: короче, проще, с призывом…' : 'Пожелания: акцент на сроках, цитата губернатора…'}
            aria-label="Пожелания к релизу"
            className={cn(
              'field-sizing-content max-h-40 min-h-16 w-full resize-none rounded-[10px] border border-brand-control bg-brand-row-bg py-2 pr-12 pl-3 text-base text-brand-ink outline-none placeholder:text-brand-muted lg:text-ui-sm',
              'motion-safe:transition-[border-color,background-color,box-shadow] motion-safe:duration-150 hover:border-brand-primary hover:bg-white focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-row-border',
            )}
          />
          <DictationButton
            value={instruction}
            onChange={setInstruction}
            label="Пожелания к релизу"
            isDisabled={generate.isPending}
            className="absolute right-1.5 bottom-1.5"
          />
        </span>
        <button
          type="submit"
          aria-disabled={generate.isPending || isDraftBusy}
          className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-brand-primary text-ui-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:cursor-progress aria-disabled:opacity-80 lg:h-9"
        >
          {generate.isPending ? (
            <LoaderCircle aria-hidden className="size-4 shrink-0 motion-safe:animate-spin" strokeWidth={2.25} />
          ) : (
            <Sparkles aria-hidden className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:rotate-12" strokeWidth={2} />
          )}
          {generate.isPending ? progress.label('Готовим релиз') : release ? 'Обновить релиз' : 'Сгенерировать релиз'}
        </button>
        {generate.isError && (
          <p role="alert" className="text-ui-sm text-brand-high-text">
            {errorMessage(generate.error, 'Не удалось подготовить релиз. Попробуйте ещё раз.')}
          </p>
        )}
      </form>

      {releases.isPending ? (
        <div aria-busy="true" aria-label="Загрузка релиза" className="flex flex-col gap-2">
          <Skeleton height={16} radius={1} />
          <Skeleton height={12} width="80%" radius={1} />
          <Skeleton height={12} radius={1} />
        </div>
      ) : releases.isError ? (
        <p className="flex flex-wrap items-center gap-x-2 text-ui-sm text-brand-high-text">
          Не удалось загрузить релизы.
          <button type="button" onClick={() => releases.refetch()} className="font-semibold text-brand-accent hover:text-brand-primary">
            Повторить
          </button>
        </p>
      ) : release ? (
        <ReleaseView release={release} />
      ) : (
        <p className="text-ui-sm text-brand-muted">
          {tone === 'social'
            ? 'Короткий пост с хэштегами по фактам черновика.'
            : 'Официальный релиз для сайта правительства: заголовок, лид, суть и контакты — только по фактам черновика.'}
        </p>
      )}
    </div>
  )
}

function ReleaseView({ release }: { release: PressRelease }) {
  const showToast = useToast()

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(releaseText(release))
      showToast({ uniqueID: 'press-release-copied', body: 'Текст релиза скопирован' })
    } catch {
      showToast({ uniqueID: 'press-release-copy-failed', type: 'error', body: 'Не удалось скопировать. Выделите текст вручную.' })
    }
  }

  const contacts = release.contacts && [release.contacts.department, release.contacts.name, release.contacts.phone, release.contacts.email].filter(Boolean).join(', ')

  return (
    <article aria-label="Текст релиза" className="flex flex-col gap-2 border-t border-brand-divider pt-3 text-ui-sm text-brand-ink">
      <div className="flex items-center gap-2">
        {release.isStale && <span className="text-ui-sm text-brand-medium-text">Черновик изменился — обновите релиз</span>}
        <button
          type="button"
          onClick={copy}
          className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-[4px] px-1 text-ui-sm font-semibold text-brand-accent transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-ring lg:min-h-0"
        >
          <Copy aria-hidden className="size-3.5" strokeWidth={2.25} />
          Копировать
        </button>
      </div>
      <h4 className="text-ui font-semibold text-balance">{release.headline}</h4>
      <p className="text-ui-sm font-medium">{release.lead}</p>
      {release.body.map((paragraph, index) => (
        <p key={index} className="text-ui-sm">
          {paragraph}
        </p>
      ))}
      {release.keyFacts.length > 0 && (
        <ul className="flex list-disc flex-col gap-1 pl-4">
          {release.keyFacts.map((fact, index) => (
            <li key={index}>{fact}</li>
          ))}
        </ul>
      )}
      {release.quote && (
        <blockquote className="border-l-2 border-brand-row-border pl-2.5 italic">
          «{release.quote.text.trim()}»
          {(release.quote.author || release.quote.position) && (
            <span className="block not-italic text-brand-nav-idle">{[release.quote.author, release.quote.position].filter(Boolean).join(', ')}</span>
          )}
        </blockquote>
      )}
      {contacts && (
        <p className="text-ui-sm text-brand-nav-idle">
          <span className="text-brand-muted">Контакты: </span>
          {contacts}
        </p>
      )}
      {release.hashtags.length > 0 && <p className="text-ui-sm break-words text-brand-accent">{release.hashtags.join(' ')}</p>}
      {release.missingInfo.length > 0 && (
        <div className="mt-1 flex flex-col gap-1 rounded-[8px] bg-brand-row-bg px-2.5 py-2">
          <p className="text-ui-sm font-medium text-brand-nav-idle">Уточните перед публикацией</p>
          <ul className="flex list-disc flex-col gap-0.5 pl-4 text-brand-nav-idle">
            {release.missingInfo.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}
