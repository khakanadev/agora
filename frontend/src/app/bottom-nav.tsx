import { NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { useKeyboardOpen } from '@/shared/lib/use-keyboard-open'
import { navigation } from './navigation'

export function BottomNav() {
  const isKeyboardOpen = useKeyboardOpen()
  const { pathname } = useLocation()

  return (
    <nav
      aria-label="Разделы"
      hidden={isKeyboardOpen}
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-(--safe-bottom) pl-(--safe-left) pr-(--safe-right) lg:hidden"
    >
      <ul className="grid h-14 grid-cols-3">
        {navigation.map(({ to, match, shortLabel, icon: Icon }) => (
          <li key={to} className="contents">
            <NavLink
              to={to}
              aria-current={match(pathname) ? 'page' : undefined}
              className={
                cn(
                  'flex flex-col items-center justify-center gap-0.5 text-xs font-medium text-muted-foreground transition-colors',
                  'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                  match(pathname) && 'text-primary',
                )
              }
            >
              <Icon aria-hidden className="size-5" strokeWidth={1.75} />
              {shortLabel}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
