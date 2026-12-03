import { NavLink, useLocation } from 'react-router'
import logo from '@/assets/agora.svg'
import { brand } from '@/config/brand'
import { NewDocumentsBell } from '@/features/documents/new-documents-bell'
import { cn } from '@/lib/utils'
import { navigation } from './navigation'

export function AppHeader() {
  const { pathname } = useLocation()

  return (
    <header className="pt-(--safe-top)">
      <div className="relative mx-auto flex h-14 w-full max-w-[1366px] items-center px-4 lg:h-15 lg:px-16">
        <NavLink
          to="/"
          aria-label={`${brand.name} — на главную`}
          className="-ml-2.5 flex items-center gap-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-ring"
        >
          <img src={logo} alt="" width={50} height={50} className="size-10 lg:size-[50px]" />
          <span aria-hidden className="pt-0.5 text-[22px] leading-none font-semibold tracking-[-0.04em] text-black lg:text-logo">
            {brand.wordmark.lead}
            <span className="text-brand-accent">{brand.wordmark.tail}</span>
          </span>
        </NavLink>

        <nav aria-label="Основная навигация" className="absolute inset-y-0 left-1/2 hidden -translate-x-1/2 lg:block">
          <ul className="flex h-full items-center gap-10">
            {navigation.map((item) => {
              const isActive = item.match(pathname)
              return (
                <li key={item.to} className="h-full">
                  <NavLink
                    to={item.to}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group relative flex h-full items-center text-ui font-medium text-brand-nav-idle transition-colors hover:text-black',
                      'after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:origin-bottom after:scale-y-0 after:rounded-t-[3px] after:bg-brand-accent',
                      'motion-safe:after:transition-transform motion-safe:after:duration-200',
                      'focus-visible:outline-none',
                      isActive && 'font-semibold text-brand-accent after:scale-y-100 hover:text-brand-accent',
                    )}
                  >
                    <span className="grid rounded-sm group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring">
                      <span aria-hidden className="invisible col-start-1 row-start-1 font-semibold">
                        {item.label}
                      </span>
                      <span className="col-start-1 row-start-1 text-center">{item.label}</span>
                    </span>
                  </NavLink>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="ml-auto">
          <NewDocumentsBell />
        </div>
      </div>
    </header>
  )
}
