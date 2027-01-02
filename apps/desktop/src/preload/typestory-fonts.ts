import type { IpcRenderer } from 'electron'
import {
  TYPESTORY_FONT_CHANNELS,
  isTypeStoryFontScanResult,
  type TypeStoryFontApi
} from '@tylina/editor-host/typestory-fonts'

export function createTypeStoryFontPreloadApi(
  ipcRenderer: Pick<IpcRenderer, 'invoke'>
): TypeStoryFontApi {
  return {
    async scan() {
      const result = await ipcRenderer.invoke(TYPESTORY_FONT_CHANNELS.scan)
      if (!isTypeStoryFontScanResult(result)) throw new Error('字体服务返回了无效结果')
      return result
    }
  }
}
