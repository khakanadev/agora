import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { maxApp } from './max-bridge'

export function useMaxBridge() {
  const location = useLocation()
  const navigate = useNavigate()
  const canGoBack = location.key !== 'default'

  useEffect(() => {
    const app = maxApp()
    if (!app) return
    const back = () => navigate(-1)
    if (canGoBack) {
      app.BackButton.show()
      app.BackButton.onClick(back)
    } else {
      app.BackButton.hide()
    }
    return () => app.BackButton.offClick(back)
  }, [canGoBack, navigate])

  useEffect(() => {
    const app = maxApp()
    if (!app) return
    const openOutside = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[target="_blank"]') : null
      if (!link?.href) return
      event.preventDefault()
      app.openLink(link.href)
    }
    document.addEventListener('click', openOutside)
    return () => document.removeEventListener('click', openOutside)
  }, [])
}
