import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@astryxdesign/core/Button'
import { request } from '@/shared/api/http'
import { documentDetailsSchema, type DocumentDetails } from './schema'
import { documentQuery } from './queries'

export function DocumentTextEditor({ document }: { document: DocumentDetails }) {
  const [text, setText] = useState(document.text ?? '')
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: () => request(`/api/v1/documents/${encodeURIComponent(document.id)}/text`, documentDetailsSchema, {
      method: 'PATCH', body: { text },
    }),
    onSuccess: (updated) => {
      client.setQueryData(documentQuery(updated.id).queryKey, updated)
      void client.invalidateQueries({ queryKey: ['documents'] })
    },
  })
  return (
    <details className="text-ui text-brand-ink">
      <summary className="min-h-11 cursor-pointer content-center text-brand-accent">Редактировать текст</summary>
      <form className="grid gap-3" onSubmit={(event) => {
        event.preventDefault()
        if (text.trim() && !save.isPending) save.mutate()
      }}>
        <label htmlFor="document-text">Текст документа</label>
        <textarea id="document-text" value={text} onChange={(event) => {
          setText(event.target.value)
          save.reset()
        }} maxLength={500_000} rows={16} disabled={save.isPending} className="w-full rounded-md border border-brand-row-border p-3 text-ui focus-visible:outline-ring" />
        <p className="text-ui text-brand-muted">После сохранения пересчитайте сводку по исправленному тексту.</p>
        <Button label="Сохранить текст" type="submit" isLoading={save.isPending} isDisabled={!text.trim() || text === document.text} />
        {save.isError && <p role="alert" className="text-ui text-brand-high-text">Не удалось сохранить текст. Попробуйте ещё раз.</p>}
        {save.isSuccess && <p role="status" className="text-ui text-brand-low-text">Текст сохранён</p>}
      </form>
    </details>
  )
}
