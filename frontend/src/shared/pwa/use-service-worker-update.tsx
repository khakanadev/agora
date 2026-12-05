import { useEffect } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { useToast } from '@astryxdesign/core/Toast'
import { useRegisterSW } from 'virtual:pwa-register/react'

export function useServiceWorkerUpdate() {
  const showToast = useToast()
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  useEffect(() => {
    if (!needRefresh) return

    return showToast({
      body: 'Доступна новая версия',
      uniqueID: 'sw-update',
      isAutoHide: false,
      endContent: <Button label="Обновить" size="sm" variant="primary" onClick={() => updateServiceWorker()} />,
    })
  }, [needRefresh, showToast, updateServiceWorker])
}
