import { FileCheck } from 'lucide-react'
import { SectionPlaceholder } from './section-placeholder'

export function CheckPage() {
  return (
    <SectionPlaceholder
      title="Проверить документ"
      description="Проверка документов скоро появится. Пока можно посмотреть свежие документы."
      icon={FileCheck}
    />
  )
}
