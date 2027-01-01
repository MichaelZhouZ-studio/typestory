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

const result = { schemaVersion: 1, executable: exePath, ok: false }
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
        ?.querySelectorAll('button, input, select, textarea').length ?? -1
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
  if (shell.shellVersion !== '0.1.0' || shell.ribbonTabs !== 7 || shell.ribbonBodyControls !== 0) {
    throw new Error(`cold-start shell audit failed: ${JSON.stringify(shell)}`)
  }
  result.ok = true
  writeFileSync(join(artifactDir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8')
  console.log(`[coldstart] PASS title="${windowTitle}" windows=${windowCount} tabs=${shell.ribbonTabs} controls=${shell.ribbonBodyControls}`)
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
