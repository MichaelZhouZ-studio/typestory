/**
 * TypeStory v0.1.5 unit checks (BSL 1.1).
 * Folded into the existing `unit.release-manifest` stage: bundles the pure
 * TypeScript modules with esbuild (no new dependency) and asserts the v0.1.5
 * stage-one behaviour: rich Chinese diagnostics, view-command validation and
 * the whitelist registry consistency (4 atoms approved from isolated).
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const outDir = join(repoRoot, 'e2e-artifacts', 'unit')

async function bundle(entry, name) {
  mkdirSync(outDir, { recursive: true })
  const outfile = join(outDir, name)
  await build({
    absWorkingDir: repoRoot,
    entryPoints: [join(repoRoot, entry)],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    logLevel: 'silent'
  })
  return import(`${pathToFileURL(outfile).href}?t=${Date.now()}`)
}

test('rich compile diagnostics: Chinese category / location / hint with raw preserved', async () => {
  const diagnostic = await bundle('packages/editor/src/app/compile-diagnostic.ts', 'compile-diagnostic.mjs')
  const { describeCompileDiagnostic, parseDiagnosticLocation } = diagnostic

  const syntax = describeCompileDiagnostic('error: unclosed delimiter\n  ┌─ main.typ:3:12')
  assert.equal(syntax.title, '编译未通过')
  assert.equal(syntax.category, '语法')
  assert.equal(syntax.location, '第 3 行第 12 列')
  assert.match(syntax.hint, /[\u4e00-\u9fff]/)
  assert.ok(syntax.raw.includes('unclosed delimiter'))

  assert.equal(describeCompileDiagnostic('error: unknown variable: foo').category, '标识符')
  assert.equal(describeCompileDiagnostic('error: label `sec` does not exist').category, '交叉引用')
  assert.equal(describeCompileDiagnostic('error: file not found: img.png').category, '资源')
  assert.equal(describeCompileDiagnostic('error: duplicate label <a>').category, '定义')
  const fallback = describeCompileDiagnostic('something odd happened')
  assert.equal(fallback.category, '编译')
  assert.equal(fallback.location, null)
  assert.equal(parseDiagnosticLocation('at line 7'), '第 7 行')
})

test('view commands validate: toggleNavigationPane is valueless, setNavigationPaneView is allowlisted', async () => {
  const ribbon = await bundle('packages/editor-host/src/typestory-ribbon.ts', 'typestory-ribbon.mjs')
  const { normalizeTypeStoryRibbonCommand } = ribbon
  assert.deepEqual(normalizeTypeStoryRibbonCommand({ kind: 'toggleNavigationPane' }), { kind: 'toggleNavigationPane' })
  assert.equal(normalizeTypeStoryRibbonCommand({ kind: 'toggleNavigationPane', value: 'x' }), null)
  assert.deepEqual(
    normalizeTypeStoryRibbonCommand({ kind: 'setNavigationPaneView', value: 'thumbnails' }),
    { kind: 'setNavigationPaneView', value: 'thumbnails' }
  )
  assert.deepEqual(
    normalizeTypeStoryRibbonCommand({ kind: 'setNavigationPaneView', value: 'outline' }),
    { kind: 'setNavigationPaneView', value: 'outline' }
  )
  assert.equal(normalizeTypeStoryRibbonCommand({ kind: 'setNavigationPaneView', value: 'bogus' }), null)
  assert.equal(normalizeTypeStoryRibbonCommand({ kind: 'setNavigationPaneView' }), null)
  assert.ok(ribbon.TYPESTORY_VIEW_COMMANDS.includes('toggleNavigationPane'))
  assert.ok(ribbon.TYPESTORY_VIEW_COMMANDS.includes('setNavigationPaneView'))
})

test('feature registry: v0.1.5 atoms are whitelisted from isolated, consistency holds', async () => {
  const registry = await bundle('packages/editor-host/src/typestory-feature-registry.ts', 'feature-registry.mjs')
  const summary = registry.assertFeatureRegistryConsistency()
  assert.equal(summary.ok, true, `violations: ${summary.violations.join('; ')}`)
  // v0.1.6 步骤 3 新增 7 枚纯函数语法原子（全部 enabled，隔离数不变）。
  assert.equal(summary.enabled, 24)
  assert.equal(summary.isolated, 11)
  for (const id of ['navigation-pane-outline', 'page-thumbnails', 'standard-keyboard-shortcuts', 'rich-diagnostic-notice']) {
    assert.equal(registry.isFeatureEnabled(id), true, `${id} must be enabled`)
    const atom = registry.TYPESTORY_FEATURE_ATOMS.find((entry) => entry.id === id)
    assert.ok(atom, `${id} catalog entry missing`)
    assert.equal(atom.status, 'enabled')
    assert.equal(atom.owner, 'v0.1.5')
    assert.ok(atom.mountPoints.length >= 2)
  }
  assert.equal(registry.TYPESTORY_FEATURE_ATOMS.length, 35)
  for (const id of [
    'ribbon-break-controls',
    'ribbon-page-numbering',
    'ribbon-page-columns',
    'ribbon-font-size-step',
    'ribbon-paragraph-metrics',
    'ribbon-cross-reference-picker',
    'ribbon-find-replace-buttons'
  ]) {
    assert.equal(registry.isFeatureEnabled(id), true, `${id} must be enabled`)
    const atom = registry.TYPESTORY_FEATURE_ATOMS.find((entry) => entry.id === id)
    assert.ok(atom, `${id} catalog entry missing`)
    assert.equal(atom.status, 'enabled')
    assert.equal(atom.owner, 'v0.1.6')
  }
})
