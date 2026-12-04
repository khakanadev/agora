import type { ReactNode } from 'react'
import { Skeleton } from '@astryxdesign/core/Skeleton'
import { cn } from '@/lib/utils'
import { Panel } from './analysis-ui'

type ReportSkeletonProps = {
  file?: ReactNode
  className?: string
}

export function ReportSkeleton({ file, className }: ReportSkeletonProps) {
  return (
    <div aria-hidden className={cn('mt-3 flex flex-col gap-5 lg:mt-6', className)}>
      <span className="flex flex-col gap-2.5 px-1">
        {file ?? <Bars widths={['18%']} />}
        <Bars widths={['60%']} height={16} />
        <Bars widths={['35%']} />
      </span>

      <span className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <Panel className="pt-3 pb-4">
          <Title>Ошибки и как их исправить</Title>
          <span className="mt-3 flex flex-col gap-3">
            {[0, 1, 2].map((index) => (
              <span key={index} className="flex gap-3 rounded-[10px] border border-brand-row-border bg-white p-4">
                <span className="size-7 shrink-0 rounded-full bg-brand-row-selected-bg" />
                <span className="flex flex-1 flex-col gap-2.5 pt-1">
                  <Skeleton index={index} height={10} width="35%" radius={2} />
                  <Bars widths={['80%']} />
                  <span className="border-l-2 border-brand-divider pl-3">
                    <Bars widths={['90%', '55%']} gap="gap-2" />
                  </span>
                  <span className="rounded-[8px] bg-brand-row-bg px-3 py-2.5">
                    <Bars widths={['20%', '70%', '85%']} gap="gap-2" />
                  </span>
                </span>
              </span>
            ))}
          </span>
        </Panel>

        <span className="flex flex-col gap-5">
          <Panel className="flex flex-col gap-3.5 pt-4 pb-4">
            <span className="h-11 w-full rounded-[4px] bg-brand-row-bg ring-1 ring-brand-row-border lg:h-8" />
            <Bars widths={['60%', '45%', '40%', '65%', '55%']} gap="gap-5" className="px-1 pt-1" />
          </Panel>
          <Panel className="pt-3 pb-4">
            <Title>Упомянутые акты</Title>
            <Bars widths={['70%', '90%', '40%']} className="mt-3" gap="gap-2.5" />
          </Panel>
        </span>
      </span>
    </div>
  )
}

function Title({ children }: { children: ReactNode }) {
  return <p className="text-ui font-semibold text-brand-ink">{children}</p>
}

function Bars({ widths, gap = 'gap-3', height = 10, className }: { widths: string[]; gap?: string; height?: number; className?: string }) {
  return (
    <span className={cn('flex flex-col', gap, className)}>
      {widths.map((width, index) => (
        <Skeleton key={index} index={index} height={height} width={width} radius={2} />
      ))}
    </span>
  )
}
