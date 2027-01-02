import type { IpcMain } from 'electron'
import { TYPESTORY_FONT_CHANNELS } from '@tylina/editor-host/typestory-fonts'
import { resolveFontDirectories, scanFontDirectories } from './service'

export function registerTypestoryFontIpc(ipcMain: IpcMain): void {
  ipcMain.handle(TYPESTORY_FONT_CHANNELS.scan, () => scanFontDirectories(resolveFontDirectories()))
}
