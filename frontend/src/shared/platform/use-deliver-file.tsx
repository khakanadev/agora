import { Button } from '@astryxdesign/core/Button'
import { useToast } from '@astryxdesign/core/Toast'
import { isTouchDevice, saveBlob } from './platform'

export function useDeliverFile() {
  const showToast = useToast()

  return (blob: Blob, fileName: string, note?: string) => {
    if (!isTouchDevice()) {
      saveBlob(blob, fileName)
      return
    }
    showToast({
      uniqueID: `file-${fileName}`,
      body: note ? `${note}. Файл готов` : 'Файл готов',
      isAutoHide: false,
      endContent: <Button label="Скачать" size="sm" variant="primary" onClick={() => saveBlob(blob, fileName)} />,
    })
  }
}
