import { useEffect, useRef, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { Icon } from '@astryxdesign/core/Icon'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { FileX, Search, SearchX } from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { importanceOptions, isDocumentType, isImportance, typeOptions } from '@/features/documents/dictionaries'
import { DocumentPanel } from '@/features/documents/document-panel'
import { DocumentRow } from '@/features/documents/document-row'
import { FilterMenu } from '@/features/documents/filter-menu'
import { useDocuments } from '@/features/documents/use-documents'
import type { DocumentPreview } from '@/features/documents/schema'
import { cn } from '@/lib/utils'
import { media } from '@/shared/lib/breakpoints'
import { Pagination } from '@/shared/ui/pagination'

type SheetState = { fromList?: boolean } | null

export function DocumentsPage() {
  const isDesktop = useMediaQuery(media.desktop)
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const importanceParam = searchParams.get('importance')
  const typeParam = searchParams.get('type')
  const pageParam = Number(searchParams.get('page'))
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1
  const filters = {
    query,
    importance: isImportance(importanceParam) ? importanceParam : null,
    type: isDocumentType(typeParam) ? typeParam : null,
    page,
  }
  const hasFilters = Boolean(filters.query || filters.importance || filters.type)

  const [searchState, setSearchState] = useState({ query, value: query })
  if (searchState.query !== query) setSearchState({ query, value: query })
  const search = searchState.query === query ? searchState.value : query
  const setSearch = (value: string) => setSearchState({ query, value })
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const setParamsRef = useRef(setSearchParams)
  useEffect(() => { setParamsRef.current = setSearchParams }, [setSearchParams])
  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
  }, [query])
  useEffect(() => () => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
  }, [])

  const changeSearch = (value: string) => {
    setSearch(value)
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      setParamsRef.current((params) => {
        if (value.trim()) params.set('q', value.trim())
        else params.delete('q')
        params.delete('page')
        params.delete('doc')
        return params
      }, { replace: true })
    }, 300)
  }
  const { data, isError, isPlaceholderData, refetch, isRefetching } = useDocuments(filters)
  const listRef = useRef<HTMLElement>(null)

  const items = data?.items ?? []
  const selectedParam = searchParams.get('doc')
  const selected = items.find((item) => item.id === selectedParam) ?? (isDesktop ? items[0] : undefined)

  const updateParams = (update: (params: URLSearchParams) => void, state: SheetState = location.state as SheetState) =>
    setSearchParams(
      (params) => {
        update(params)
        return params
      },
      { replace: true, state },
    )

  const setParam = (key: string, value: string | null) =>
    updateParams((params) => {
      if (value) params.set(key, value)
      else params.delete(key)
      if (key !== 'page' && key !== 'doc') params.delete('page')
    })

  const changePage = (next: number) => {
    updateParams((params) => {
      if (next > 1) params.set('page', String(next))
      else params.delete('page')
      params.delete('doc')
    })
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    listRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  }

  useEffect(() => {
    if (!data || isPlaceholderData || data.items.length > 0 || page === 1) return
    const lastPage = Math.max(1, Math.ceil(data.total / data.pageSize))
    setSearchParams(
      (params) => {
        if (lastPage > 1) params.set('page', String(lastPage))
        else params.delete('page')
        return params
      },
      { replace: true },
    )
  }, [data, isPlaceholderData, page, setSearchParams])

  const selectDocument = (id: string) => {
    if (id === selectedParam) return
    setSearchParams(
      (params) => {
        params.set('doc', id)
        return params
      },
      { replace: isDesktop || selectedParam !== null, state: { fromList: true } },
    )
  }

  const closeSheet = () => {
    if ((location.state as SheetState)?.fromList) navigate(-1)
    else setParam('doc', null)
  }

  const resetFilters = () => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
    setSearch('')
    updateParams((params) => {
      params.delete('q')
      params.delete('importance')
      params.delete('type')
      params.delete('page')
    })
  }

  return (
    <div className="mx-auto w-full max-w-[1366px] px-4 pb-10 lg:px-16">
      <h1 className="sr-only" tabIndex={-1} data-page-title>
        Новые документы
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-3 lg:mt-5 lg:max-w-[924px] lg:flex-nowrap lg:gap-5">
        <label
          className={cn(
            'group relative flex h-11 w-full lg:h-[30px] items-center rounded-[8px] border border-brand-input-border bg-white lg:w-auto lg:min-w-0 lg:flex-1',
            'motion-safe:transition-colors motion-safe:duration-150 hover:not-focus-within:border-brand-row-border focus-within:border-brand-control',
          )}
        >
          <Search
            aria-hidden
            strokeWidth={1.75}
            className="pointer-events-none absolute left-2.5 size-4 text-brand-muted group-focus-within:text-brand-accent motion-safe:transition-colors motion-safe:duration-150"
          />
          <span className="sr-only">Поиск документов</span>
          <input
            type="search"
            value={search}
            maxLength={500}
            onChange={(event) => changeSearch(event.target.value)}
            placeholder="Поиск по названию, описанию и тексту"
            enterKeyHint="search"
            autoComplete="off"
            className="h-full w-full rounded-[8px] bg-transparent pr-3 pl-[36px] text-ui text-brand-ink outline-none placeholder:text-brand-muted"
          />
        </label>
        <FilterMenu
          label="Важность"
          emptyLabel="Любая важность"
          value={filters.importance}
          options={importanceOptions}
          onChange={(value) => setParam('importance', value)}
        />
        <FilterMenu
          label="Тип"
          emptyLabel="Любой тип"
          value={filters.type}
          options={typeOptions}
          onChange={(value) => setParam('type', value)}
        />
      </div>

      <div className="mt-5 flex items-start gap-5">
        <section
          ref={listRef}
          aria-label="Список документов"
          className="min-w-0 flex-1 scroll-mt-4 lg:max-w-[924px]"
        >
          {isError ? (
            <EmptyState
              icon={<Icon icon={FileX} />}
              title="Не удалось загрузить документы"
              description="Проверьте подключение к интернету и попробуйте ещё раз."
              actions={<Button label="Повторить" variant="primary" isLoading={isRefetching} onClick={() => refetch()} />}
            />
          ) : !data ? (
            <RowsSkeleton />
          ) : items.length === 0 ? (
            hasFilters ? (
              <EmptyState
                icon={<Icon icon={SearchX} />}
                title="Ничего не нашлось"
                description="Под выбранные условия документов нет. Измените запрос или сбросьте фильтры."
                actions={<Button label="Сбросить фильтры" onClick={resetFilters} />}
              />
            ) : (
              <EmptyState
                title="Новых документов пока нет"
                description="Как только на сайтах госучреждений появятся новые документы, они будут здесь."
                actions={<Button label="Обновить" isLoading={isRefetching} onClick={() => refetch()} />}
              />
            )
          ) : (
            <div className="flex flex-col gap-5">
              <ul className={cn('flex flex-col gap-2 transition-opacity', isPlaceholderData && 'opacity-60')}>
                {items.map((document) => (
                  <li key={document.id}>
                    <DocumentRow document={document} isSelected={document.id === selected?.id} onSelect={selectDocument} onOpen={(id) => navigate(`/documents/${id}`)} />
                  </li>
                ))}
              </ul>
              <Pagination
                page={data.page}
                pageSize={data.pageSize}
                totalItems={data.total}
                onChange={changePage}
                isPending={isPlaceholderData}
              />
            </div>
          )}
        </section>

        {isDesktop && selected && (
          <aside
            aria-label="Краткая информация о документе"
            className="sticky top-4 w-[293px] shrink-0 rounded-[10px] border border-brand-panel-border bg-brand-panel-bg px-3.5 pt-3 pb-3"
          >
            <DocumentPanel key={selected.id} document={selected} />
          </aside>
        )}
      </div>

      {!isDesktop && (
        <Drawer open={selected !== undefined} onOpenChange={(isOpen) => !isOpen && closeSheet()} showSwipeHandle>
          <DrawerContent>{selected && <DocumentSheet document={selected} />}</DrawerContent>
        </Drawer>
      )}
    </div>
  )
}

function DocumentSheet({ document }: { document: DocumentPreview }) {
  return (
    <>
      <DrawerHeader className="pt-2 group-data-[swipe-axis=y]/drawer-popup:text-left">
        <DrawerTitle className="text-ui leading-[22px] font-medium text-brand-ink">{document.title}</DrawerTitle>
      </DrawerHeader>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-[calc(1rem+var(--safe-bottom))]">
        <DocumentPanel document={document} hasTitle={false} />
      </div>
    </>
  )
}

function RowsSkeleton() {
  return (
    <ul aria-busy="true" aria-label="Загрузка документов" className="flex flex-col gap-2">
      {Array.from({ length: 6 }, (_, index) => (
        <li key={index}>
          <Skeleton index={index} height={62} radius={3} />
        </li>
      ))}
    </ul>
  )
}
