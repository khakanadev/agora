import { NavLink } from 'react-router'
import logo from '@/assets/agora.svg'
import { brand } from '@/config/brand'
import { NewDocumentsBell } from '@/features/documents/new-documents-bell'
import { InstallButton } from '@/shared/pwa/install-button'
import { HeaderNav } from './header-nav'

export function AppHeader() {
  return (
    <header className="pt-[max(var(--safe-top),0.5rem)] lg:pt-(--safe-top)">
      <div className="relative mx-auto flex h-14 w-full max-w-[1366px] items-center px-4 lg:h-15 lg:px-16">
        <NavLink
          to="/draft"
          aria-label={`${brand.name} — генерация черновика`}
          className="-ml-2.5 flex items-center gap-1.5 rounded-md focus-visible:outline-2 focus-visible:outline-ring"
        >
          <img src={logo} alt="" width={50} height={50} className="size-10 lg:size-[50px]" />
          <span aria-hidden className="pt-0.5 text-[22px] leading-none font-semibold tracking-[-0.04em] text-brand-ink lg:text-logo">
            {brand.wordmark.lead}
            <span className="text-brand-accent">{brand.wordmark.tail}</span>
            <span className="ml-px inline-block size-1 rounded-full bg-brand-accent lg:size-[5px]" />
          </span>
        </NavLink>

        <HeaderNav />

        <div className="ml-auto flex items-center gap-2">
          <InstallButton />
          <NewDocumentsBell />
        </div>
      </div>
    </header>
  )
}
