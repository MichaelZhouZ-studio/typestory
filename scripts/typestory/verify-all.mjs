#!/usr/bin/env node
/**
 * TypeStory `npm run verify:all` orchestrator (BSL 1.1).
 * Layers:
 *   1. guard.disk-workspace       build guard (disk floor, stale cleanup, key path)
 *   2. contracts.repo-truth       static/license/version/update-endpoint contracts
 *   3. unit.release-manifest      manifest + Ed25519 + updater-schema unit tests
 *   4. component.shell-ssr        real ShellSkeleton SSR markup audit
 *   5. build.desktop              electron-vite build (typecheck + bundles)
 *   6. package.desktop-dir        electron-builder --dir (real packaged app)
 *   7. smoke.coldstart            packed app cold start: title TypeStory, 1 window
 *   8. e2e.runtime-single-instance one long-lived Electron instance E2E
 * Fails fast with the stage name printed. Endpoint checks run post-Release via
 * `npm run verify:update-endpoints` (they need the published Release asset).
 */
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const isWindows = process.platform === 'win32'

function run(label, command, args, options = {}) {
  console.log(`\n===== [verify:all] stage: ${label} =====`)
  const startedAt = performance.now()
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? repoRoot,
    stdio: 'inherit',
    env: { ...process.env, ...(options.env ?? {}) },
    shell: isWindows && options.shell !== false
  })
  const ms = Math.round(performance.now() - startedAt)
  if (result.error) {
    console.error(`[verify:all] stage ${label} could not start: ${result.error.message}`)
    process.exit(1)
  }
  if (result.status !== 0) {
    console.error(`[verify:all] FAILED stage ${label} (exit ${result.status}) after ${ms} ms`)
    process.exit(result.status ?? 1)
  }
  console.log(`[verify:all] PASS stage ${label} (${ms} ms)`)
}

const args = new Set(process.argv.slice(2))
const staticOnly = args.has('--static')
const e2eOnly = args.has('--e2e')

if (!e2eOnly) {
  run('guard.disk-workspace', process.execPath, ['scripts/build-guard.mjs'], { shell: false })
  run('contracts.repo-truth', process.execPath, ['scripts/typestory/verify-contracts.mjs'], { shell: false })
  run('unit.release-manifest', process.execPath, ['--test', 'scripts/typestory/release-manifest.test.mjs', 'scripts/typestory/v015-unit.test.mjs', 'scripts/typestory/v016-unit.test.mjs'], { shell: false })
  run('component.shell-ssr', process.execPath, ['scripts/typestory/verify-shell-ssr.mjs'], { shell: false })
}
if (!staticOnly) {
  if (!e2eOnly) {
    run('build.desktop', isWindows ? 'pnpm.cmd' : 'pnpm', ['--filter', '@tylina/desktop', 'build'])
    // 止血加固：包装 electron-builder --dir —— 打包前断言 out/main 已生成，
    // 打包后断言 app.asar 内含主进程入口且为本轮产物（阶段名不变）。
    run('package.desktop-dir', process.execPath, ['scripts/typestory/package-desktop-dir.mjs'], { shell: false })
  }
  run('smoke.coldstart', process.execPath, ['apps/desktop/tests/typestory/coldstart-smoke.mjs'], { shell: false })
  run('e2e.runtime-single-instance', process.execPath, ['apps/desktop/tests/typestory/electron-runtime-e2e.mjs'], { shell: false })
}

console.log(`\n[verify:all] ALL STAGES PASSED${staticOnly ? ' (static subset)' : e2eOnly ? ' (e2e subset)' : ''}`)
