import { createBrowserRouter, Navigate } from 'react-router'
import { CheckAnalysisPage } from '@/pages/check-analysis-page'
import { CheckPage } from '@/pages/check-page'
import { CheckReportPage } from '@/pages/check-report-page'
import { DocumentPage } from '@/pages/document-page'
import { DocumentsPage } from '@/pages/documents-page'
import { DraftPage } from '@/pages/draft-page'
import { NotFoundPage } from '@/pages/not-found-page'
import { RootLayout } from './root-layout'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to="/draft" replace /> },
      { path: 'documents', element: <DocumentsPage /> },
      { path: 'documents/:id', element: <DocumentPage /> },
      { path: 'check', element: <CheckPage /> },
      { path: 'check/analysis', element: <CheckAnalysisPage /> },
      { path: 'check/:id', element: <CheckReportPage /> },
      { path: 'draft', element: <DraftPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
