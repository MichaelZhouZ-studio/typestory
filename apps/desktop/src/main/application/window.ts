import {
  BrowserWindow,
  nativeTheme,
  shell,
  type BrowserWindowConstructorOptions
} from 'electron'

import { forwardSourceEditorLanguageServiceNotifications } from '../source-editor/language-service-ipc'
import { type SourceEditorLanguageService } from '@tylina/node-runtime/language-service'

export function createMainWindow({
  isDev,
  preloadPath,
  rendererHtmlPath,
  rendererUrl,
  sourceEditorLanguageService
}: {
  isDev: boolean
  preloadPath: string
  rendererHtmlPath: string
  rendererUrl?: string
  sourceEditorLanguageService: SourceEditorLanguageService
}): BrowserWindow {
  const mainWindow = new BrowserWindow(createMainWindowOptions({ preloadPath }))

  // 启动隐藏 → 注入首帧主题色并等字体就绪 → 显示，杜绝白闪/主题跳变。
  mainWindow.once('ready-to-show', () => {
    const fontsReady = mainWindow.webContents
      .executeJavaScript('document.fonts.ready.then(() => true)', true)
      .catch(() => false)
    const bounded = Promise.race([
      fontsReady,
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 600))
    ])
    void bounded.finally(() => {
      if (!mainWindow.isDestroyed()) mainWindow.show()
    })
  })
  const stopForwardingSourceEditorLanguageService =
    forwardSourceEditorLanguageServiceNotifications({
      service: sourceEditorLanguageService,
      webContents: mainWindow.webContents
    })
  mainWindow.once('closed', stopForwardingSourceEditorLanguageService)

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url)
    return { action: 'deny' }
  })

  if (isDev && rendererUrl) {
    void mainWindow.loadURL(rendererUrl)
  } else {
    void mainWindow.loadFile(rendererHtmlPath)
  }

  return mainWindow
}

export function createMainWindowOptions({
  preloadPath
}: {
  preloadPath: string
}): BrowserWindowConstructorOptions {
  return {
    width: 1280,
    height: 900,
    minWidth: 900,
    minHeight: 640,
    title: 'TypeStory',
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#14161a' : '#f7f5f0',
    show: false,
    autoHideMenuBar: false,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      sandbox: false,
      backgroundThrottling: false
    }
  }
}
