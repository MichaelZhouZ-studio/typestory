/**
 * TypeStory 自有代码（BSL 1.1，见仓库根 LICENSE）。
 * 开始选项卡命令桥：外壳只发送命令与接收按钮态，不接触文档模型。
 */
import type { IpcRenderer } from 'electron'
import {
  TYPESTORY_RIBBON_CHANNELS,
  isTypeStoryRibbonState,
  normalizeTypeStoryRibbonCommand,
  type TypeStoryRibbonApi
} from '@tylina/editor-host/typestory-ribbon'

export function createTypeStoryRibbonPreloadApi(
  ipcRenderer: Pick<IpcRenderer, 'send' | 'on' | 'removeListener'>
): TypeStoryRibbonApi {
  return {
    execute(command) {
      const normalized = normalizeTypeStoryRibbonCommand(command)
      if (normalized) ipcRenderer.send(TYPESTORY_RIBBON_CHANNELS.execute, normalized)
    },
    onApply(handler) {
      const listener = (_event: unknown, value: unknown): void => {
        const normalized = normalizeTypeStoryRibbonCommand(value)
        if (normalized) handler(normalized)
      }
      ipcRenderer.on(TYPESTORY_RIBBON_CHANNELS.apply, listener)
      return () => ipcRenderer.removeListener(TYPESTORY_RIBBON_CHANNELS.apply, listener)
    },
    publishState(state) {
      if (isTypeStoryRibbonState(state)) {
        ipcRenderer.send(TYPESTORY_RIBBON_CHANNELS.state, state)
      }
    },
    onState(handler) {
      const listener = (_event: unknown, value: unknown): void => {
        if (isTypeStoryRibbonState(value)) handler(value)
      }
      ipcRenderer.on(TYPESTORY_RIBBON_CHANNELS.state, listener)
      return () => ipcRenderer.removeListener(TYPESTORY_RIBBON_CHANNELS.state, listener)
    }
  }
}
