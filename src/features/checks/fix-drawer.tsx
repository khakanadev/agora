import { useState } from 'react'
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { TextArea } from '@astryxdesign/core/TextArea'
import { useToast } from '@astryxdesign/core/Toast'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Scale } from 'lucide-react'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { cn } from '@/lib/utils'
import { media } from '@/shared/lib/breakpoints'
import { isTouchDevice, saveBlob } from '@/shared/platform/platform'
import { useDeliverFile } from '@/shared/platform/use-deliver-file'
import { ActionButton } from './analysis-ui'
import { buildFixedDocument, requestFixPlan, type FixItem } from './fixes'
import { withoutServiceCodes } from './service-codes'

type FixDrawerProps = {
  reviewId: string
  findingIds: string[]
  isOpen: boolean
  onClose: () => void
}

export function FixDrawer({ reviewId, findingIds, isOpen, onClose }: FixDrawerProps) {
  const isDesktop = useMediaQuery(media.desktop)

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()} swipeDirection={isDesktop ? 'right' : 'down'} showSwipeHandle={!isDesktop}>
      <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:40rem] data-[swipe-axis=y]:h-[calc(100dvh-4rem)]">
        <div className="flex min-h-0 flex-1 flex-col">
          <DrawerHeader className="border-b border-brand-divider pb-3 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
            <DrawerTitle className="text-ui font-semibold text-brand-ink">Исправление ошибок</DrawerTitle>
            <DrawerDescription className="text-ui text-pretty text-brand-nav-idle">
              Отметьте правки и при необходимости поправьте текст. Сервер подставит их в оригинал и вернёт DOCX.
            </DrawerDescription>
          </DrawerHeader>
          {isOpen && <FixPlanView reviewId={reviewId} findingIds={findingIds} onDone={onClose} />}
        </div>
      </DrawerContent>
    </Drawer>
  )
}

function planSummary(summary: string, items: FixItem[]) {
  if (items.every((item) => !item.suggested)) return 'Автоматические правки сейчас недоступны. Впишите исправленный текст сами — сервер подставит его в документ.'
  return withoutServiceCodes(summary) || `Предложено правок: ${items.length}.`
}

function isApplicable(item: FixItem) {
  return Boolean(item.original?.trim())
}

function FixPlanView({ reviewId, findingIds, onDone }: { reviewId: string; findingIds: string[]; onDone: () => void }) {
  const showToast = useToast()
  const deliverFile = useDeliverFile()
  const plan = useQuery({
    queryKey: ['checks', 'fix', reviewId],
    queryFn: () => requestFixPlan(reviewId),
    staleTime: Infinity,
  })
  const [texts, setTexts] = useState<Record<string, string>>({})
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set())

  const items = (plan.data?.items ?? []).filter((item) => !item.finding_id || findingIds.includes(item.finding_id))
  const textOf = (item: FixItem) => texts[item.id] ?? item.suggested ?? ''
  const chosen = items.filter((item) => isApplicable(item) && textOf(item).trim() && !excluded.has(item.id))

  const download = useMutation({
    mutationFn: () => buildFixedDocument(reviewId, chosen.map((item) => ({ ...item, suggested: textOf(item).trim() }))),
    onSuccess: ({ blob, fileName, applied }) => {
      const note = applied > 0 ? `Применено правок: ${applied}` : 'Совпадений в тексте не нашлось'
      if (isTouchDevice()) deliverFile(blob, fileName, note)
      else {
        saveBlob(blob, fileName)
        showToast({ uniqueID: `fixed-${reviewId}-${Date.now()}`, body: note })
      }
      onDone()
    },
  })

  const toggle = (id: string, isOn: boolean) =>
    setExcluded((current) => {
      const next = new Set(current)
      if (isOn) next.delete(id)
      else next.add(id)
      return next
    })

  if (plan.isPending) {
    return (
      <div aria-busy="true" aria-label="Готовим правки" className="flex flex-col gap-3 p-4">
        <p className="text-ui text-brand-nav-idle">Готовим правки — это может занять до минуты.</p>
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} height={132} radius={3} />
        ))}
      </div>
    )
  }

  if (plan.isError) {
    return (
      <div className="flex flex-col items-start gap-3 p-4">
        <p role="alert" className="text-ui text-brand-high-text">Не удалось получить правки от сервера.</p>
        <ActionButton onClick={() => void plan.refetch()}>Повторить</ActionButton>
      </div>
    )
  }

  if (items.length === 0) {
    return <p className="p-4 text-ui text-brand-nav-idle">{withoutServiceCodes(plan.data.summary) || 'Исправлять нечего — серьёзных замечаний нет.'}</p>
  }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
        <p className="mb-3 text-ui text-brand-nav-idle">{planSummary(plan.data.summary, items)}</p>
        <ol className="flex flex-col gap-2">
          {items.map((item) => (
            <FixRow
              key={item.id}
              item={item}
              text={textOf(item)}
              isChosen={chosen.includes(item)}
              onText={(value) => setTexts((current) => ({ ...current, [item.id]: value }))}
              onToggle={(isOn) => toggle(item.id, isOn)}
            />
          ))}
        </ol>
      </div>
      <footer className="flex flex-col gap-2 border-t border-brand-divider p-4 pb-[calc(1rem+var(--safe-bottom))]">
        {download.isError && (
          <p role="alert" className="text-ui text-brand-high-text">
            {download.error.message}
          </p>
        )}
        <ActionButton tone="primary" className="w-full lg:h-11" disabled={chosen.length === 0 || download.isPending} onClick={() => download.mutate()}>
          {download.isPending ? 'Собираем документ…' : chosen.length > 0 ? `Скачать исправленный DOCX · ${chosen.length}` : 'Выберите хотя бы одну правку'}
        </ActionButton>
      </footer>
    </>
  )
}

type FixRowProps = {
  item: FixItem
  text: string
  isChosen: boolean
  onText: (value: string) => void
  onToggle: (isOn: boolean) => void
}

function FixRow({ item, text, isChosen, onText, onToggle }: FixRowProps) {
  const applicable = isApplicable(item)

  return (
    <li className={cn('rounded-[10px] border bg-brand-row-bg p-3 text-ui', isChosen ? 'border-brand-primary' : 'border-brand-row-border')}>
      <div className="flex items-start gap-2">
        {applicable ? (
          <CheckboxInput label={withoutServiceCodes(item.title)} value={isChosen} isDisabled={!text.trim()} onChange={onToggle} />
        ) : (
          <p className="text-ui font-medium text-brand-ink">{withoutServiceCodes(item.title)}</p>
        )}
      </div>
      {item.explanation && <p className="mt-1 text-ui text-brand-nav-idle">{withoutServiceCodes(item.explanation)}</p>}

      {applicable ? (
        <>
          <p className="mt-3 text-ui-sm font-semibold text-brand-muted uppercase">Было</p>
          <blockquote className="mt-1 rounded-[6px] border-l-2 border-brand-high-border bg-white px-3 py-2 text-brand-ink">
            <span className="line-clamp-4 whitespace-pre-line">{item.original}</span>
          </blockquote>
          <div className="mt-3">
            <TextArea
              label="Станет"
              value={text}
              onChange={onText}
              rows={4}
              placeholder="Впишите исправленный фрагмент"
              description={item.suggested ? undefined : 'Готового текста нет — впишите исправление сами'}
            />
          </div>
        </>
      ) : (
        <p className="mt-2 text-ui text-brand-muted">Это замечание не привязано к фрагменту текста — исправьте его вручную.</p>
      )}

      {item.requires_legal_review && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-ui-sm font-medium text-brand-medium-text">
          <Scale aria-hidden className="size-3.5" />
          Нужна проверка юриста
        </p>
      )}
    </li>
  )
}
