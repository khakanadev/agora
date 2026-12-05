import { queryOptions } from '@tanstack/react-query'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { ApiError } from '@/shared/api/http'
import { env } from '@/shared/config/env'

const renderWidth = 1240

export type PdfPage = { src: string; width: number; height: number }

async function renderPdfPages(path: string, signal: AbortSignal): Promise<PdfPage[]> {
  const response = await fetch(new URL(path, env.VITE_API_URL ?? window.location.origin), { signal })
  if (!response.ok) throw new ApiError(response.status, null)
  const data = new Uint8Array(await response.arrayBuffer())

  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  const loading = pdfjs.getDocument({ data })

  try {
    const pdf = await loading.promise
    const pages: PdfPage[] = []
    for (let number = 1; number <= pdf.numPages; number += 1) {
      const page = await pdf.getPage(number)
      const viewport = page.getViewport({ scale: renderWidth / page.getViewport({ scale: 1 }).width })
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      await page.render({ canvas, viewport }).promise
      pages.push({ src: canvas.toDataURL('image/png'), width: canvas.width, height: canvas.height })
    }
    return pages
  } finally {
    await loading.destroy()
  }
}

export const pdfPagesQuery = (path: string) =>
  queryOptions({
    queryKey: ['drafts', 'pdf', path],
    queryFn: ({ signal }) => renderPdfPages(path, signal),
    staleTime: Infinity,
  })
