#!/usr/bin/env node
/**
 * TypeStory cold-start process smoke (BSL 1.1).
 * One packaged Electron launch without a file: shell is visible, exactly one
 * window exists, window/document title is the product name `TypeStory`.
 * This is separate from the single-instance runtime E2E so that E2E keeps one
 * long-lived browser instance for its whole flow.
 */
import { _electron as electron } from '@playwright/test'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..', '..', '..')
const exePath = process.env.TYPESTORY_E2E_EXE?.trim() || join(repoRoot, 'release', 'win-unpacked', 'TypeStory.exe')
const artifactDir = join(repoRoot, 'e2e-artifacts', 'coldstart')
mkdirSync(artifactDir, { recursive: true })
if (!existsSync(exePath)) {
  console.error(`[coldstart] packaged app not found: ${exePath}`)
  process.exit(1)
}
// 止血加固：被测 asar 必须包含主进程入口（防止"可双击却崩"的坏产物冒充本轮产物）。
const asarPath = join(repoRoot, 'release', 'win-unpacked', 'resources', 'app.asar')
let asarMainEntryPresent = false
try {
  const { createRequire } = await import('node:module')
  const asar = createRequire(import.meta.url)('@electron/asar')
  const entries = asar.listPackage(asarPath).map((entry) => entry.replace(/\\/g, '/'))
  asarMainEntryPresent = entries.includes('/out/main/index.js')
} catch (error) {
  console.error(`[coldstart] could not inspect asar: ${error.message}`)
}
if (!asarMainEntryPresent) {
  console.error(`[coldstart] FAIL: app.asar does not contain out/main/index.js — refuse to smoke-test a broken artifact`)
  process.exit(1)
}

const tempRoot = mkdtempSync(join(tmpdir(), 'typestory-coldstart-'))
const userData = join(tempRoot, 'user-data')
mkdirSync(userData, { recursive: true })
const env = {
  ...process.env,
  TYLINA_USER_DATA_DIR: userData,
  TYPESTORY_DISABLE_UPDATE_CHECK: '1'
}
// 当测试由 Electron 宿主环境发起时，ELECTRON_RUN_AS_NODE 会被继承，
// 使被测应用以 Node 模式启动并立刻退出；冒烟进程必须显式清除。
delete env.ELECTRON_RUN_AS_NODE

const result = { schemaVersion: 1, executable: exePath, ok: false, asarMainEntry: asarMainEntryPresent }
let app
try {
  const startedAt = performance.now()
  app = await electron.launch({ executablePath: exePath, args: [], env, timeout: 90_000 })
  const win = await app.firstWindow({ timeout: 90_000 })
  await win.waitForSelector('[data-testid="typestory-shell"]', { timeout: 60_000 })
  await win.waitForTimeout(800)
  const windowTitle = await win.title()
  const documentTitle = await win.evaluate(() => document.title)
  const windowCount = app.windows().length
  const shell = await win.evaluate(() => {
    const root = document.querySelector('[data-testid="typestory-shell"]')
    const ribbon = document.querySelector('[data-testid="typestory-ribbon"]')
    return {
      shellVersion: root?.getAttribute('data-typestory-version') ?? null,
      ribbonTabs: ribbon ? ribbon.querySelectorAll('[role="tab"]').length : -1,
      ribbonBodyControls: document
        .querySelector('[data-testid="ts-ribbon-body"]')
        ?.querySelectorAll('button, input, select, textarea').length ?? -1,
      titlebar: Boolean(document.querySelector('[data-testid="ts-titlebar"]')),
      statusBar: Boolean(document.querySelector('[data-testid="ts-status-bar"]')),
      placeholders: document.querySelectorAll('[data-testid^="ts-word-control-"]').length,
      fakeButtons: [...document.querySelectorAll('[data-testid^="ts-word-control-"]')]
        .filter((node) => node.matches('button, a, input, select, textarea')).length,
      topbarAppearanceControls: document.querySelectorAll('[data-testid="ts-titlebar"] [data-testid^="ts-skin-"], [data-testid="ts-titlebar"] [data-testid^="ts-mode-"]').length,
      fontComboboxes: document.querySelectorAll('[role="combobox"][data-testid="ts-cmd-font-family-search"]').length,
      contextualTabs: document.querySelectorAll('[data-testid="ts-context-tabs"]').length,
      v016Controls: ['ts-cmd-font-grow', 'ts-cmd-font-shrink', 'ts-cmd-find', 'ts-cmd-replace']
        .filter((id) => document.querySelector(`[data-testid="${id}"]`)).length,
      // 主进程真正起来的证据：preload 桥（由主进程注入的 ipcRenderer 通道）可用。
      mainBridgeAlive: typeof window.tylina?.typestoryRibbon?.execute === 'function' &&
        typeof window.tylina?.documentIntelligence?.renderedPositionsForSourceOffset === 'function'
    }
  })
  await win.screenshot({ path: join(artifactDir, 'coldstart.png') })
  result.launchMs = Math.round(performance.now() - startedAt)
  result.windowTitle = windowTitle
  result.documentTitle = documentTitle
  result.windowCount = windowCount
  result.shell = shell
  if (windowTitle !== 'TypeStory') throw new Error(`cold-start window title is not TypeStory: ${JSON.stringify(windowTitle)}`)
  if (documentTitle !== 'TypeStory') throw new Error(`cold-start document title is not TypeStory: ${JSON.stringify(documentTitle)}`)
  if (windowCount !== 1) throw new Error(`expected 1 window, got ${windowCount}`)
  if (!shell.mainBridgeAlive) throw new Error(`main-process bridge is not alive: ${JSON.stringify(shell)}`)
  if (shell.shellVersion !== '0.1.6' || shell.ribbonTabs !== 7 || shell.ribbonBodyControls !== 36 ||
      !shell.titlebar || !shell.statusBar || shell.placeholders !== 15 || shell.fakeButtons !== 0 ||
      shell.topbarAppearanceControls !== 0 || shell.fontComboboxes !== 1 || shell.contextualTabs !== 0 ||
      shell.v016Controls !== 4) {
    throw new Error(`cold-start shell audit failed: ${JSON.stringify(shell)}`)
  }

  // 持久化 + 首帧无闪：显式选择 ink + dark，关闭后以同一 userData 再冷启动，
  // 断言首帧内联脚本在 React 挂载前已打好 data-skin × data-mode × data-theme。
  await win.evaluate(async () => {
    window.localStorage.setItem('typestory.skin', 'ink')
    window.localStorage.setItem('tylina.colorTheme', 'dark')
    window.__typestoryTheme.apply()
    await window.tylina.editorSettings.updateColorTheme('dark')
  })
  await app.close()
  app = undefined
  const restartedAt = performance.now()
  app = await electron.launch({ executablePath: exePath, args: [], env, timeout: 90_000 })
  const restartWin = await app.firstWindow({ timeout: 90_000 })
  await restartWin.waitForSelector('[data-testid="typestory-shell"]', { timeout: 60_000 })
  await restartWin.waitForFunction(
    () => getComputedStyle(document.documentElement).getPropertyValue('--ts-background').trim() !== '',
    null,
    { timeout: 15_000 }
  )
  const persisted = await restartWin.evaluate(() => {
    const headScript = document.head.querySelector('script')
    const attrs = document.documentElement.dataset
    return {
      inlineBootstrapFirst: Boolean(headScript && headScript.textContent?.includes('__typestoryTheme')),
      skin: attrs.skin,
      mode: attrs.mode,
      resolved: attrs.theme,
      colorScheme: document.documentElement.style.colorScheme,
      backgroundToken: getComputedStyle(document.documentElement).getPropertyValue('--ts-background').trim()
    }
  })
  result.persistence = { ...persisted, relaunchMs: Math.round(performance.now() - restartedAt) }
  if (!persisted.inlineBootstrapFirst || persisted.skin !== 'ink' || persisted.mode !== 'dark' ||
      persisted.resolved !== 'dark' || persisted.colorScheme !== 'dark' || persisted.backgroundToken !== '#0d0f12') {
    throw new Error(`persisted appearance / first-frame check failed: ${JSON.stringify(persisted)}`)
  }
  result.ok = true
  writeFileSync(join(artifactDir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8')
  console.log(`[coldstart] PASS title="${windowTitle}" windows=${windowCount} tabs=${shell.ribbonTabs} controls=${shell.ribbonBodyControls} mainBridge=alive asarMainEntry=true persistence=ink/dark`)
} catch (error) {
  result.error = error instanceof Error ? error.stack ?? error.message : String(error)
  try {
    writeFileSync(join(artifactDir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8')
  } catch {
    // ignore diagnostics errors
  }
  console.error(`[coldstart] FAIL: ${result.error}`)
} finally {
  if (app) await app.close().catch(() => {})
  rmSync(tempRoot, { recursive: true, force: true })
}
process.exit(result.ok ? 0 : 1)
