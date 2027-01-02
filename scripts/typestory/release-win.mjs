#!/usr/bin/env node
/**
 * TypeStory Windows release orchestrator (BSL 1.1):
 *   build desktop → build NSIS installer → sign installer + latest.json.
 * Requires TYPESTORY_SIGNING_KEY_PATH (absolute path outside the repo).
 * Never uploads; publishing is a separate explicit `gh release` step.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, renameSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const isWindows = process.platform === 'win32'

// electron-builder 在解包官方 Electron 分发前会 rm 旧 win-unpacked（上千文件），
// 会被宿主批量删除保护拦截。沿用「旧缓存可逆移出」结论：先 rename 到仓库外暂存区。
function movePreviousUnpackedAside() {
  const staleRoot = join(repoRoot, '..', '_stale')
  for (const name of ['win-unpacked', 'win-unpacked.tmp']) {
    const dir = join(repoRoot, 'release', name)
    if (!existsSync(dir)) continue
    mkdirSync(staleRoot, { recursive: true })
    const slot = join(staleRoot, `${name}-previous-${Date.now()}`)
    renameSync(dir, slot)
    console.log(`[release:win] previous ${name} moved reversibly to _stale/${slot.split(/[\\/]/).pop()}`)
  }
}

function run(label, command, args, cwd = repoRoot) {
  console.log(`\n===== [release:win] ${label} =====`)
  const quotedCommand = isWindows && command.includes(' ') ? `"${command}"` : command
  const quotedArgs = isWindows
    ? args.map((arg) => (arg.includes(' ') && !arg.startsWith('"') ? `"${arg}"` : arg))
    : args
  const result = spawnSync(quotedCommand, quotedArgs, {
    cwd,
    stdio: 'inherit',
    shell: isWindows,
    env: process.env
  })
  if (result.error || result.status !== 0) {
    console.error(`[release:win] FAILED ${label} (${result.error?.message ?? result.status})`)
    process.exit(result.status ?? 1)
  }
}

run('guard disk-workspace', process.execPath, ['scripts/build-guard.mjs'])
run('build desktop', isWindows ? 'pnpm.cmd' : 'pnpm', ['--filter', '@tylina/desktop', 'build'])
movePreviousUnpackedAside()
// 离线 Electron 分发（与 package-desktop-dir.mjs 同一约定）：网络镜像不稳定时避免重新下载。
const builderArgs = ['exec', 'electron-builder', '--win', '--publish', 'never']
const electronDist = process.env.TYPESTORY_ELECTRON_DIST?.trim()
if (electronDist) {
  if (!existsSync(electronDist)) {
    console.error(`[release:win] TYPESTORY_ELECTRON_DIST not found: ${electronDist}`)
    process.exit(1)
  }
  builderArgs.push(`-c.electronDist=${electronDist.includes(' ') ? `"${electronDist}"` : electronDist}`)
}
run('electron-builder NSIS', isWindows ? 'pnpm.cmd' : 'pnpm', builderArgs, join(repoRoot, 'apps', 'desktop'))
run('sign installer + latest.json', process.execPath, ['scripts/typestory/prepare-release-assets.mjs'])
console.log('\n[release:win] release assets prepared in release/')
