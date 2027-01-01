#!/usr/bin/env node
/**
 * TypeStory `package.desktop-dir` stage wrapper (BSL 1.1).
 *
 * 止血加固（本地打包产物 ERR_MODULE_NOT_FOUND 事件）：
 * 1. 打包前断言 `apps/desktop/out/main/index.js` 已生成 —— 主进程与渲染器
 *    必须一起重建完成才允许打包；`out/main` 缺失直接失败，不产出"可双击
 *    却崩"的 exe（electron-builder 对 files glob `out` 空匹配是静默通过
 *    的，曾产出只含 package.json 的坏 asar）。
 * 2. 打包后断言 `release/win-unpacked/resources/app.asar`：
 *    - 存在且为本轮产物（mtime 不早于打包开始时刻，残留产物不得冒充）；
 *    - asar 头内含 `out/main/index.js` 与 `out/preload/index.mjs`。
 * 3. 阶段名称保持 `package.desktop-dir` 不变，仅替换 verify-all 内的命令。
 */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, renameSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const desktopDir = join(repoRoot, 'apps', 'desktop')
const mainEntry = join(desktopDir, 'out', 'main', 'index.js')
const preloadEntry = join(desktopDir, 'out', 'preload', 'index.mjs')
const rendererIndex = join(desktopDir, 'out', 'renderer')
const asarPath = join(repoRoot, 'release', 'win-unpacked', 'resources', 'app.asar')
const isWindows = process.platform === 'win32'

function fail(message) {
  console.error(`[package.desktop-dir] FAIL: ${message}`)
  process.exit(1)
}

// 1) 打包前：主进程 / 预加载 / 渲染器产物齐全
for (const [label, path] of [
  ['main entry', mainEntry],
  ['preload entry', preloadEntry]
]) {
  if (!existsSync(path)) {
    fail(`${label} missing at ${path} — run the full desktop build (main + renderer together) before packaging; refusing to produce a broken exe`)
  }
}
if (!existsSync(rendererIndex)) {
  fail(`renderer bundle missing at ${rendererIndex} — run the full desktop build before packaging`)
}
console.log(`[package.desktop-dir] pre-check OK: out/main/index.js + out/preload/index.mjs + out/renderer present`)

// 可逆移出上一轮 win-unpacked（rename 非删除，不触发批量删除保护）；
// 打包后断言 asar 为本轮 mtime，残留产物结构性无法冒充本轮产物。
const staleRoot = join(repoRoot, '..', '_stale')
const unpackedDir = join(repoRoot, 'release', 'win-unpacked')
if (existsSync(unpackedDir)) {
  mkdirSync(staleRoot, { recursive: true })
  const slot = join(staleRoot, `win-unpacked-previous-${Date.now()}`)
  try {
    renameSync(unpackedDir, slot)
    console.log(`[package.desktop-dir] previous win-unpacked moved reversibly to _stale/${slot.split('\\').pop()}`)
  } catch (error) {
    fail(`could not move previous win-unpacked aside: ${error.message}`)
  }
}

const startedAt = Date.now()

// 2) electron-builder --dir（与本轮之前完全一致的命令；可选离线 electronDist）
const builderArgs = ['exec', 'electron-builder', '--dir', '--publish', 'never']
const electronDist = process.env.TYPESTORY_ELECTRON_DIST?.trim()
if (electronDist) {
  if (!existsSync(electronDist)) fail(`TYPESTORY_ELECTRON_DIST not found: ${electronDist}`)
  builderArgs.push(`-c.electronDist=${electronDist}`)
}
const result = spawnSync(isWindows ? 'pnpm.cmd' : 'pnpm', builderArgs, {
  cwd: desktopDir,
  stdio: 'inherit',
  shell: isWindows
})
if (result.error) fail(`electron-builder could not start: ${result.error.message}`)
if (result.status !== 0) fail(`electron-builder exited with ${result.status}`)

// 3) 打包后：asar 为本轮产物且包含主进程入口
if (!existsSync(asarPath)) fail(`asar not found after packaging: ${asarPath}`)
const asarMtime = statSync(asarPath).mtimeMs
if (asarMtime < startedAt) {
  fail(`asar mtime (${new Date(asarMtime).toISOString()}) predates this packaging run — stale win-unpacked must not stand in for this round's artifact`)
}

const require = createRequire(import.meta.url)
let entries
try {
  const asar = require('@electron/asar')
  entries = asar.listPackage(asarPath).map((entry) => entry.replace(/\\/g, '/'))
} catch (error) {
  fail(`could not inspect asar: ${error.message}`)
}
const hasMain = entries.includes('/out/main/index.js')
const hasPreload = entries.includes('/out/preload/index.mjs')
const rendererCount = entries.filter((entry) => entry.startsWith('/out/renderer/')).length
if (!hasMain) fail(`asar does not contain out/main/index.js — packaged app would crash with ERR_MODULE_NOT_FOUND`)
if (!hasPreload) fail(`asar does not contain out/preload/index.mjs`)
if (rendererCount === 0) fail(`asar does not contain out/renderer bundle files`)
console.log(
  `[package.desktop-dir] PASS asar evidence: out/main/index.js + out/preload/index.mjs + ${rendererCount} renderer files in app.asar (mtime ${new Date(asarMtime).toISOString()})`
)
