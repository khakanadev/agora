import { useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { navigation } from './navigation'

type Pill = { left: number; width: number }

export function HeaderNav() {
  const { pathname } = useLocation()
  const listRef = useRef<HTMLUListElement>(null)
  const [pill, setPill] = useState<Pill | null>(null)
  const [canAnimate, setCanAnimate] = useState(false)
  const activeIndex = navigation.findIndex((item) => item.match(pathname))

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return

    const measure = () => {
      const active = list.querySelector<HTMLElement>('[data-active]')
      if (!active) return setPill(null)
      const listBox = list.getBoundingClientRect()
      const activeBox = active.getBoundingClientRect()
      setPill({ left: activeBox.left - listBox.left, width: activeBox.width })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    void document.fonts.ready.then(measure)
    const frame = requestAnimationFrame(() => setCanAnimate(true))

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [activeIndex])

  return (
    <nav aria-label="Основная навигация" className="absolute inset-y-0 left-1/2 hidden -translate-x-1/2 items-center lg:flex">
      <ul ref={listRef} className="relative flex items-center gap-1.5">
        {pill && (
          <li
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-y-0 rounded-full bg-brand-primary shadow-pill',
              canAnimate && 'motion-safe:transition-[left,width] motion-safe:duration-350 motion-safe:ease-glide',
            )}
            style={{ left: pill.left, width: pill.width }}
          />
        )}
        {navigation.map((item, index) => {
          const isActive = index === activeIndex
          return (
            <li key={item.to} className="relative">
              <NavLink
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                data-active={isActive || undefined}
                className={cn(
                  'flex h-[34px] items-center rounded-full px-4 text-ui font-medium transition-colors duration-200',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  isActive ? 'text-white' : 'text-brand-nav-idle hover:text-brand-ink',
                )}
              >
                {item.label}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
