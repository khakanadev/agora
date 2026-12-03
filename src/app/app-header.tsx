import { NavLink, useLocation } from 'react-router'
import logo from '@/assets/agora.svg'
import { brand } from '@/config/brand'
import { cn } from '@/lib/utils'
import { navigation } from './navigation'

export function AppHeader() {
  const { pathname } = useLocation()

  return (
    <header className="relative mx-auto flex h-14 w-full max-w-[1366px] items-center px-4 pt-(--safe-top) lg:h-15 lg:px-16">
      <NavLink to="/" className="-ml-2.5 flex items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-ring">
        <img src={logo} alt="" width={50} height={50} className="size-10 lg:size-[50px]" />
        <span className="text-[22px] leading-none text-black lg:text-logo">{brand.name}</span>
      </NavLink>

      <nav aria-label="Основная навигация" className="absolute left-1/2 hidden -translate-x-1/2 lg:block">
        <ul className="flex items-center gap-10">
          {navigation.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                aria-current={item.match(pathname) ? 'page' : undefined}
                className={
                  cn(
                    'rounded-sm text-ui font-medium text-black transition-colors hover:text-brand-accent',
                    'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
                    item.match(pathname) && 'text-brand-accent',
                  )
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
