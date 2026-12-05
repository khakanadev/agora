import { FileX } from 'lucide-react'
import { SectionPlaceholder } from './section-placeholder'

export function NotFoundPage() {
  return <SectionPlaceholder title="Страница не найдена" description="Такой страницы нет. Вернитесь к списку документов." icon={FileX} />
}
