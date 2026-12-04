import { useToast } from '@astryxdesign/core/Toast'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { plural } from '@/shared/lib/format'
import { analyzeDocument, analyzePendingDocuments, syncDocuments } from './api'
import { documentQuery } from './queries'

export function useSyncDocuments() {
  const queryClient = useQueryClient()
  const showToast = useToast()

  return useMutation({
    mutationFn: async () => {
      const synced = await syncDocuments()
      const analysis = await analyzePendingDocuments()
      return { created: synced.created, analyzed: analysis.analyzed }
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ['documents'] })
      const found =
        result.created > 0
          ? `Найдено ${result.created} ${plural(result.created, { one: 'новый документ', few: 'новых документа', many: 'новых документов' })}`
          : 'Новых документов нет'
      const analyzed = result.analyzed > 0 ? `, сводки готовы для ${result.analyzed}` : ''
      showToast({ uniqueID: 'documents-sync', body: `${found}${analyzed}` })
    },
    onError: () => showToast({ uniqueID: 'documents-sync', type: 'error', body: 'Не удалось проверить источники. Попробуйте позже.' }),
  })
}

export function useAnalyzeDocument(id: string) {
  const queryClient = useQueryClient()
  const showToast = useToast()

  return useMutation({
    mutationFn: () => analyzeDocument(id),
    onSuccess: async (document) => {
      queryClient.setQueryData(documentQuery(id).queryKey, document)
      await queryClient.invalidateQueries({ queryKey: ['documents'] })
      showToast({ uniqueID: `analyze-${id}`, body: 'Сводка обновлена' })
    },
    onError: () => showToast({ uniqueID: `analyze-${id}`, type: 'error', body: 'Не удалось пересчитать сводку' }),
  })
}
