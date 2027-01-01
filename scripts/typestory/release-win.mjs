#!/usr/bin/env node
/**
 * TypeStory Windows release orchestrator (BSL 1.1):
 *   build desktop → build NSIS installer → sign installer + latest.json.
 * Requires TYPESTORY_SIGNING_KEY_PATH (absolute path outside the repo).
 * Never uploads; publishing is a separate explicit `gh release` step.
 */
import { spawnSync } from 'node:child_process'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const isWindows = process.platform === 'win32'

function run(label, command, args, cwd = repoRoot) {
  console.log(`\n===== [release:win] ${label} =====`)
  const result = spawnSync(command, args, {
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

run('build desktop', isWindows ? 'pnpm.cmd' : 'pnpm', ['--filter', '@tylina/desktop', 'build'])
run('electron-builder NSIS', isWindows ? 'pnpm.cmd' : 'pnpm', ['exec', 'electron-builder', '--win', '--publish', 'never'], join(repoRoot, 'apps', 'desktop'))
run('sign installer + latest.json', process.execPath, ['scripts/typestory/prepare-release-assets.mjs'])
console.log('\n[release:win] release assets prepared in release/')
