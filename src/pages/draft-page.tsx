import { FilePenLine } from 'lucide-react'
import { SectionPlaceholder } from './section-placeholder'

export function DraftPage() {
  return (
    <SectionPlaceholder
      title="Генерация черновика"
      description="Раздел в разработке: здесь можно будет собрать черновик нормативного акта по вашим требованиям."
      icon={FilePenLine}
    />
  )
}
