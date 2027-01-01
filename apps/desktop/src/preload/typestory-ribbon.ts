/**
 * TypeStory 自有代码（BSL 1.1，见仓库根 LICENSE）。
 * 开始选项卡命令桥：外壳只发送命令与接收按钮态，不接触文档模型。
 */
import type { IpcRenderer } from 'electron'
import {
  TYPESTORY_RIBBON_CHANNELS,
  isTypeStoryRibbonState,
  normalizeTypeStoryRibbonCommand,
  type TypeStoryRibbonApi,
  type TypeStoryRibbonState
} from '@tylina/editor-host/typestory-ribbon'

export function createTypeStoryRibbonPreloadApi(
  ipcRenderer: Pick<IpcRenderer, 'send' | 'on' | 'removeListener'>
): TypeStoryRibbonApi {
  // 保留最后一次发布的按钮态：控件重挂载或晚订阅时立即回放，避免空态闪断。
  let lastState: TypeStoryRibbonState | null = null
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
        lastState = state
        ipcRenderer.send(TYPESTORY_RIBBON_CHANNELS.state, state)
      }
    },
    onState(handler) {
      const listener = (_event: unknown, value: unknown): void => {
        if (isTypeStoryRibbonState(value)) {
          lastState = value
          handler(value)
        }
      }
      ipcRenderer.on(TYPESTORY_RIBBON_CHANNELS.state, listener)
      if (lastState) handler(lastState)
      return () => ipcRenderer.removeListener(TYPESTORY_RIBBON_CHANNELS.state, listener)
    }
  }
}
