#!/usr/bin/env node
/**
 * TypeStory v0.1.4 feature-atom whitelist consistency gate (BSL 1.1).
 * Verifies registry single source of truth and that isolated atoms have zero
 * registrations at every mount point (including diagnostic/test popups).
 */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const read = (p) => readFileSync(join(repoRoot, p), 'utf8')

const catalog = read('packages/editor-host/src/typestory-feature-registry.ts')
const ledger = read('docs/feature-atoms.md')
const chrome = read('packages/editor/src/app/chrome.tsx')
const appSurface = read('packages/editor/src/app/app-surface.tsx')
const selectionToolbar = read('packages/editor/src/document/selection-toolbar.tsx')
const gettingStarted = read('packages/editor/src/app/getting-started.tsx')
const app = read('packages/editor/src/App.tsx')

const failures = []
const check = (ok, message) => { if (!ok) failures.push(message) }

check(/export const TYPESTORY_FEATURE_WHITELIST/.test(catalog), 'feature registry whitelist missing')
check(/export function isFeatureEnabled/.test(catalog), 'feature registry gate missing')
check(catalog.includes("id: 'ai-assistant'") && catalog.includes("status: 'isolated'"), 'AI assistant atom not isolated')
check(catalog.includes("id: 'split-source-surface'") && catalog.includes("status: 'isolated'"), 'split/source atom not isolated')
check(/export function assertFeatureRegistryConsistency/.test(catalog), 'consistency check missing')

// 五项摘注册：DOM 入口 / 命令注册 / 快捷键 / 状态存储 / 路由（含诊断/测试态弹窗）
const gates = [
  [chrome, "isFeatureEnabled('ai-assistant')", 'chrome agent button'],
  [chrome, "isFeatureEnabled('slides-mode')", 'chrome slides button'],
  [chrome, "isFeatureEnabled('version-history')", 'chrome history button'],
  [chrome, "isFeatureEnabled('split-source-surface')", 'chrome split mode button'],
  [chrome, "isFeatureEnabled('workspace-sidebar')", 'chrome sidebar corner toggle'],
  [appSurface, "isFeatureEnabled('ai-assistant')", 'EditorInteractionShell agent API'],
  [appSurface, "isFeatureEnabled('template-gallery-onboarding')", 'GettingStarted templates action'],
  [appSurface, "isFeatureEnabled('slides-mode')", 'SlidesModeSuggestionNotice'],
  [appSurface, "isFeatureEnabled('split-source-surface')", 'SplitSurface mount'],
  [selectionToolbar, "isFeatureEnabled('selection-agent-menu')", 'selection agent menu'],
  [app, "isFeatureEnabled('split-source-surface')", 'application split mode state'],
  [gettingStarted, 'if (acknowledged || expired) return null', 'pure diagnostic getting-started notice']
]
for (const [source, marker, label] of gates) {
  check(source.includes(marker), `ungated mount point: ${label}`)
}
check(gettingStarted.includes('data-feature-gate') === false, 'getting-started must not hardcode feature gate attributes')
check(ledger.includes('全量原子清单') && ledger.includes('隔离 · 未启用'), 'feature-atoms.md ledger incomplete')

const summary = {
  ok: failures.length === 0,
  registry: 'packages/editor-host/src/typestory-feature-registry.ts',
  mountPointsChecked: gates.length,
  failures
}
console.log(`[feature-atoms] ${summary.ok ? 'PASS' : 'FAIL'} mountPoints=${gates.length}`)
for (const failure of failures) console.error(`  - ${failure}`)
if (failures.length) process.exit(1)
