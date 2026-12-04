import { FileCheck, FilePenLine, FileText, type LucideIcon } from 'lucide-react'

type NavigationItem = {
  to: string
  match: (pathname: string) => boolean
  label: string
  shortLabel: string
  icon: LucideIcon
}

export const navigation: NavigationItem[] = [
  { to: '/draft', match: (pathname) => pathname.startsWith('/draft'), label: 'Генерация черновика', shortLabel: 'Черновик', icon: FilePenLine },
  { to: '/check', match: (pathname) => pathname.startsWith('/check'), label: 'Проверить документ', shortLabel: 'Проверка', icon: FileCheck },
  { to: '/documents', match: (pathname) => pathname === '/documents' || pathname.startsWith('/documents/'), label: 'Новые документы', shortLabel: 'Документы', icon: FileText },
]
