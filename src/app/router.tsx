import { createBrowserRouter } from 'react-router'
import { RootLayout } from './root-layout'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [],
  },
])
