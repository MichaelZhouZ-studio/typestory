import { dialog, type BrowserWindow, type IpcMain } from 'electron'
import { basename } from 'node:path'
import { TYPESTORY_PACKAGE_CHANNELS } from '@tylina/editor-host/typestory-package'
import type { TypestoryPackageService } from './service'

export function registerTypestoryPackageIpc(
  ipcMain: IpcMain,
  service: TypestoryPackageService,
  getWindow: () => BrowserWindow | null = () => null
): void {
  const safeOpen = (packagePath: unknown) => {
    try {
      if (typeof packagePath !== 'string') throw new Error('无效的 .typk 路径')
      return service.open(packagePath)
    } catch (error) {
      const message = `无法打开 .typk 文档：${(error as Error).message}`
      const window = getWindow()
      if (window && !window.isDestroyed()) {
        void dialog.showMessageBox(window, {
          type: 'error',
          title: '无法打开文档',
          message: '这个 TypeStory 单文件文档无法打开',
          detail: message,
          buttons: ['返回首页']
        })
      }
      throw new Error(message)
    }
  }
  ipcMain.handle(TYPESTORY_PACKAGE_CHANNELS.open, (_event, packagePath: unknown) => safeOpen(packagePath))
  ipcMain.handle(TYPESTORY_PACKAGE_CHANNELS.save, () => service.save())
  ipcMain.handle(TYPESTORY_PACKAGE_CHANNELS.saveAs, (_event, targetPath: unknown) => {
    if (typeof targetPath !== 'string') throw new Error('无效的另存为路径')
    return service.saveAs(targetPath)
  })
  ipcMain.handle(TYPESTORY_PACKAGE_CHANNELS.pickOpen, async () => {
    const window = getWindow()
    if (!window || window.isDestroyed()) return null
    const result = await dialog.showOpenDialog(window, {
      title: '打开 Typst 文档',
      properties: ['openFile'],
      filters: [
        { name: 'Typst 文档', extensions: ['typ', 'typk'] },
        { name: 'Typst 源文件', extensions: ['typ'] },
        { name: 'TypeStory 单文件文档', extensions: ['typk'] }
      ]
    })
    return result.canceled ? null : result.filePaths[0] ?? null
  })
  ipcMain.handle(TYPESTORY_PACKAGE_CHANNELS.pickSaveAs, async () => {
    const window = getWindow()
    if (!window || window.isDestroyed()) return null
    const active = service.getActive()
    const result = await dialog.showSaveDialog(window, {
      title: '另存为 TypeStory 单文件文档',
      defaultPath: active ? `${basename(active.packagePath, '.typk')}.typk` : '未命名.typk',
      filters: [{ name: 'TypeStory 单文件文档', extensions: ['typk'] }]
    })
    return result.canceled ? null : result.filePath ?? null
  })
  ipcMain.handle(TYPESTORY_PACKAGE_CHANNELS.getActive, () => service.getActive())
  ipcMain.handle(TYPESTORY_PACKAGE_CHANNELS.listFiles, () => service.listFiles())
}
