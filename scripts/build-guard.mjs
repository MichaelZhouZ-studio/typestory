#!/usr/bin/env node
/**
 * TypeStory build guard (BSL 1.1).
 * Runs before every verify:all / release:win:
 *  - reports actual workspace (resolves junctions) and free disk space
 *  - enforces a minimum free-space floor on the real build volume
 *  - removes only stale, regenerable evidence older than 7 days
 *  - rejects signing-key paths located inside the repository
 */
import { existsSync, readdirSync, realpathSync, rmSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const realRoot = realpathSync(repoRoot)
const STALE_MS = 7 * 24 * 60 * 60 * 1000
const MIN_FREE_BYTES = 1024 * 1024 * 1024

function bytesToGb(value) {
  return `${(value / 1024 / 1024 / 1024).toFixed(2)} GB`
}

function statfsSafe(path) {
  try {
    return statSync(path)
  } catch {
    return null
  }
}

function diskFreeBytes(path) {
  try {
    const stats = statfsSync(path)
    return Number(stats.bavail) * Number(stats.bsize)
  } catch (error) {
    console.warn(`[guard] disk probe unavailable for ${path}: ${error.message}`)
    return null
  }
}

// Node's fs.statfsSync is available on Node 18.15+; import lazily to keep the
// error message explicit on older toolchains.
let statfsSync
try {
  ({ statfsSync } = await import('node:fs'))
} catch {
  statfsSync = undefined
}

function driveRoot(path) {
  const resolved = resolve(path)
  const root = resolved.match(/^[A-Za-z]:\\/)?.[0] ?? (resolved.startsWith('/') ? '/' : resolved)
  return root
}

console.log(`[guard] logical workspace: ${repoRoot}`)
console.log(`[guard] physical workspace: ${realRoot}`)
if (realRoot.toLowerCase() !== repoRoot.toLowerCase()) {
  console.log('[guard] workspace path is a junction/symlink; build artifacts live on the physical volume')
}
console.log(`[guard] node: ${process.version} (${process.platform}-${process.arch})`)

const pnpmVersion = spawnSync(process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm', ['--version'], {
  cwd: repoRoot,
  encoding: 'utf8',
  shell: process.platform === 'win32'
})
console.log(
  `[guard] pnpm: ${pnpmVersion.status === 0 ? pnpmVersion.stdout.trim() : 'unavailable'}`
)

const physicalDrive = driveRoot(realRoot)
const logicalDrive = driveRoot(repoRoot)
const physicalFree = diskFreeBytes(physicalDrive)
const logicalFree = diskFreeBytes(logicalDrive)
console.log(
  `[guard] free space: physical ${physicalDrive} ${physicalFree === null ? 'unknown' : bytesToGb(physicalFree)}` +
    (logicalDrive !== physicalDrive
      ? `, logical ${logicalDrive} ${logicalFree === null ? 'unknown' : bytesToGb(logicalFree)}`
      : '')
)

// Cleanup happens before the disk floor check so stale evidence cannot block a build.
const evidenceRoot = join(realRoot, 'e2e-artifacts')
let removed = 0
if (existsSync(evidenceRoot)) {
  const now = Date.now()
  for (const entry of readdirSync(evidenceRoot)) {
    const fullPath = join(evidenceRoot, entry)
    try {
      const stat = statSync(fullPath)
      if (now - stat.mtimeMs > STALE_MS) {
        rmSync(fullPath, { recursive: true, force: true })
        removed += 1
      }
    } catch {
      // Ignore a racing deletion; the guard is best-effort for evidence only.
    }
  }
}
console.log(`[guard] stale evidence removed: ${removed} (older than 7 days)`)

if (physicalFree !== null && physicalFree < MIN_FREE_BYTES) {
  console.error(
    `[guard] FAIL: physical build volume ${physicalDrive} has ${bytesToGb(physicalFree)} free, below ${bytesToGb(MIN_FREE_BYTES)} floor.`
  )
  process.exit(1)
}

const signingKeyPath = process.env.TYPESTORY_SIGNING_KEY_PATH?.trim()
if (signingKeyPath) {
  if (!isAbsolute(signingKeyPath)) {
    console.error('[guard] FAIL: TYPESTORY_SIGNING_KEY_PATH must be absolute')
    process.exit(1)
  }
  const rel = relative(realRoot, resolve(signingKeyPath))
  if (rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))) {
    console.error('[guard] FAIL: signing key path must stay outside the repository')
    process.exit(1)
  }
  console.log('[guard] signing key path is outside the repository')
}

const detachedHead = spawnSync('git', ['symbolic-ref', '--short', 'HEAD'], {
  cwd: realRoot,
  encoding: 'utf8'
})
const gitStatus = spawnSync('git', ['status', '--porcelain'], { cwd: realRoot, encoding: 'utf8' })
if (gitStatus.status === 0) {
  const changed = gitStatus.stdout.split('\n').filter(Boolean).length
  console.log(
    `[guard] git branch: ${detachedHead.status === 0 ? detachedHead.stdout.trim() : 'detached'}, uncommitted entries: ${changed}`
  )
}
console.log('[guard] PASS')
