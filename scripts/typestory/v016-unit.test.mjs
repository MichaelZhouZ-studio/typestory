/**
 * TypeStory v0.1.6 unit checks (BSL 1.1).
 * Folded into the existing `unit.release-manifest` stage. The font fixture uses
 * synthetic SFNT files, so the list-change assertion never depends on another machine.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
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

function utf16be(value) {
  const bytes = []
  for (const character of value) {
    const code = character.codePointAt(0)
    bytes.push((code >> 8) & 0xff, code & 0xff)
  }
  return bytes
}

function syntheticFont(family) {
  const string = utf16be(family)
  const nameTable = [
    0, 0, 0, 1, 0, 18,
    0, 3, 0, 1, 0x04, 0x09, 0, 1, 0, string.length, 0, 0,
    ...string
  ]
  const header = [0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
  const record = [0x6e, 0x61, 0x6d, 0x65, 0, 0, 0, 0, 0, 0, 0, 28, 0, 0, 0, nameTable.length]
  return Buffer.from([...header, ...record, ...nameTable])
}

test('runtime font scan: family names come from font files and lists change with fixture directories', async () => {
  const service = await bundle('apps/desktop/src/main/typestory-fonts/service.ts', 'typestory-font-service.mjs')
  const root = mkdtempSync(join('C:/tsbuild', 'font-fixture-'))
  const first = join(root, 'first')
  const second = join(root, 'second')
  mkdirSync(first)
  mkdirSync(second)
  try {
    writeFileSync(join(first, 'one.ttf'), syntheticFont('Fixture Sans'))
    writeFileSync(join(first, 'two.otf'), syntheticFont('Fixture Serif'))
    writeFileSync(join(second, 'three.ttf'), syntheticFont('Another CJK'))
    const firstScan = service.scanFontDirectories([first])
    const secondScan = service.scanFontDirectories([second])
    assert.equal(firstScan.ok, true)
    assert.deepEqual(firstScan.families, ['Fixture Sans', 'Fixture Serif'])
    assert.deepEqual(secondScan.families, ['Another CJK'])
    assert.notDeepEqual(firstScan.families, secondScan.families)
    assert.equal(firstScan.files, 2)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('runtime font scan: unreadable or empty directories report 字体服务不可用', async () => {
  const service = await bundle('apps/desktop/src/main/typestory-fonts/service.ts', 'typestory-font-service-unavailable.mjs')
  const result = service.scanFontDirectories(['C:/tsbuild/this-font-directory-does-not-exist'])
  assert.equal(result.ok, false)
  assert.equal(result.error, '字体服务不可用')
  assert.deepEqual(result.families, [])
})

test('font alignment: exact case-insensitive intersection with compiler FontBook', async () => {
  const fonts = await bundle('packages/editor-host/src/typestory-fonts.ts', 'typestory-fonts.mjs')
  assert.deepEqual(
    fonts.alignTypeStoryFontFamilies(
      ['Fixture Sans', 'fixture serif', 'Only System'],
      ['FIXTURE SANS', 'Fixture Serif', 'Only Compiler']
    ),
    ['Fixture Sans', 'fixture serif']
  )
})

function applyPlan(source, plan) {
  let output = source
  for (const edit of [...plan.edits].sort((a, b) => b.startOffset - a.startOffset)) {
    output = output.slice(0, edit.startOffset) + edit.replacement + output.slice(edit.endOffset)
  }
  return output
}

const V016_BASE = [
  '#set page(width: 420pt, height: 260pt, margin: 24pt)',
  '',
  'Hello TypeStory editable text.',
  ''
].join('\n')

test('v0.1.6 step 3: break / blank page / numbering / columns write real Typst patches', async () => {
  const v016 = await bundle('packages/editor-host/src/typestory-ribbon-syntax-v016.ts', 'typestory-v016-syntax.mjs')
  const at = V016_BASE.indexOf('editable')
  const run = (kind, value) => {
    const plan = v016.prepareV016SyntaxCommand({
      source: V016_BASE, startOffset: at, endOffset: at, kind, value
    })
    assert.ok(plan, `${kind} must produce a plan`)
    return applyPlan(V016_BASE, plan)
  }
  assert.ok(run('insertBreak', 'column').includes('#colbreak()'))
  assert.ok(run('insertBreak', 'page').includes('#pagebreak()'))
  const blank = run('insertBlankPage', '')
  assert.equal((blank.match(/#pagebreak\(\)/g) ?? []).length, 2)
  assert.ok(run('setPageNumbering', '1').includes('#set page(numbering: "1")'))
  assert.ok(run('setPageNumbering', 'none').includes('#set page(numbering: none)'))
  assert.ok(run('setPageColumns', '2').includes('#set page(columns: 2)'))
  assert.equal(v016.prepareV016SyntaxCommand({
    source: V016_BASE, startOffset: at, endOffset: at, kind: 'setPageColumns', value: '9'
  }), null)
})

test('v0.1.6 step 3: paragraph metrics wrap, then merge into the existing #block', async () => {
  const v016 = await bundle('packages/editor-host/src/typestory-ribbon-syntax-v016.ts', 'typestory-v016-metrics.mjs')
  const start = V016_BASE.indexOf('Hello')
  const end = V016_BASE.indexOf('text.') + 'text.'.length
  const first = v016.prepareV016SyntaxCommand({
    source: V016_BASE, startOffset: start, endOffset: end, kind: 'setIndentLeft', value: '2em'
  })
  assert.ok(first)
  const wrapped = applyPlan(V016_BASE, first)
  assert.ok(wrapped.includes('#block(inset: (left: 2em))['))

  const inner = wrapped.indexOf('Hello')
  const innerEnd = wrapped.indexOf('text.') + 'text.'.length
  const second = v016.prepareV016SyntaxCommand({
    source: wrapped, startOffset: inner, endOffset: innerEnd, kind: 'setIndentRight', value: '1em'
  })
  assert.ok(second)
  const merged = applyPlan(wrapped, second)
  assert.ok(merged.includes('inset: (left: 2em, right: 1em)'), merged)
  assert.equal((merged.match(/#block\(/g) ?? []).length, 1, 'must merge instead of nesting a second block')

  const context = v016.inspectV016Context(merged, inner, innerEnd)
  assert.equal(context.indentLeft, '2em')
  assert.equal(context.indentRight, '1em')
})

test('v0.1.6 step 3: font size step needs a selection and stops at bounds', async () => {
  const v016 = await bundle('packages/editor-host/src/typestory-ribbon-syntax-v016.ts', 'typestory-v016-fontstep.mjs')
  const start = V016_BASE.indexOf('Hello')
  const end = start + 'Hello'.length
  assert.equal(v016.prepareV016SyntaxCommand({
    source: V016_BASE, startOffset: start, endOffset: start, kind: 'stepFontSize', value: 'grow'
  }), null, 'empty selection must not write a patch')
  const grown = v016.prepareV016SyntaxCommand({
    source: V016_BASE, startOffset: start, endOffset: end, kind: 'stepFontSize', value: 'grow'
  })
  assert.ok(applyPlan(V016_BASE, grown).includes('#text(size: 14pt)['))
  const maxSource = '#set text(size: 36pt)\nHello'
  const maxAt = maxSource.indexOf('Hello')
  assert.ok('error' in v016.resolveFontSizeStep(maxSource, maxAt, maxAt + 5, 'grow'))
  const minSource = '#set text(size: 10pt)\nHello'
  const minAt = minSource.indexOf('Hello')
  assert.ok('error' in v016.resolveFontSizeStep(minSource, minAt, minAt + 5, 'shrink'))
})

test('v0.1.6 step 3: cross reference inserts @label and reverse-reads document labels', async () => {
  const v016 = await bundle('packages/editor-host/src/typestory-ribbon-syntax-v016.ts', 'typestory-v016-xref.mjs')
  const source = '= 标题 <sec-intro>\n正文\n'
  const at = source.indexOf('正文')
  const plan = v016.prepareV016SyntaxCommand({
    source, startOffset: at, endOffset: at, kind: 'insertCrossReference', value: 'sec-intro'
  })
  assert.ok(applyPlan(source, plan).includes('@sec-intro'))
  assert.equal(v016.prepareV016SyntaxCommand({
    source, startOffset: at, endOffset: at, kind: 'insertCrossReference', value: '1bad'
  }), null)
  assert.deepEqual(v016.inspectV016Context(source, at, at).documentLabels, ['sec-intro'])
})

test('v0.1.6 step 3: command contract rejects illegal values and accepts legal ones', async () => {
  const ribbon = await bundle('packages/editor-host/src/typestory-ribbon.ts', 'typestory-ribbon-v016.mjs')
  assert.deepEqual(ribbon.normalizeTypeStoryRibbonCommand({ kind: 'setIndentLeft', value: '2em' }), { kind: 'setIndentLeft', value: '2em' })
  assert.equal(ribbon.normalizeTypeStoryRibbonCommand({ kind: 'setIndentLeft', value: '2' }), null)
  assert.equal(ribbon.normalizeTypeStoryRibbonCommand({ kind: 'setIndentLeft', value: '-2em' }), null)
  assert.equal(ribbon.normalizeTypeStoryRibbonCommand({ kind: 'setSpaceAfter', value: '999em' }), null)
  assert.deepEqual(ribbon.normalizeTypeStoryRibbonCommand({ kind: 'insertBlankPage' }), { kind: 'insertBlankPage' })
  assert.equal(ribbon.normalizeTypeStoryRibbonCommand({ kind: 'insertBlankPage', value: 'x' }), null)
  assert.deepEqual(ribbon.normalizeTypeStoryRibbonCommand({ kind: 'openReplacePanel' }), { kind: 'openReplacePanel' })
  assert.deepEqual(ribbon.normalizeTypeStoryRibbonCommand({ kind: 'insertCrossReference', value: 'sec-intro' }), { kind: 'insertCrossReference', value: 'sec-intro' })
})
