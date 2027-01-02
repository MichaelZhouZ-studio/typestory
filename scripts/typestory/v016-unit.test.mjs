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
