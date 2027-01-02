#!/usr/bin/env node
/** v0.1.6 step-2 structural gate for the Word shell and generated spec. */
import { build } from 'esbuild'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const outDir = join(repoRoot, 'e2e-artifacts', 'unit')
const outfile = join(outDir, 'verify-word-panel-spec.mjs')

export async function verifyWordPanelSpec() {
  mkdirSync(outDir, { recursive: true })
  await build({
    absWorkingDir: repoRoot,
    stdin: {
      contents: `export * from './apps/desktop/src/renderer/src/shell/word-panel-spec.ts'\nexport * from './apps/desktop/src/renderer/src/shell/word-chrome-spec.ts'`,
      resolveDir: repoRoot,
      sourcefile: 'verify-word-panel-entry.ts'
    },
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    logLevel: 'silent'
  })
  const spec = await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`)
  const read = (path) => readFileSync(join(repoRoot, path), 'utf8')
  const controls = [...spec.WORD_PANEL_CONTROLS, ...spec.WORD_CHROME_CONTROLS]
  const errors = []
  const ids = new Set()
  const patchCommands = new Set([...spec.WORD_PATCH_COMMANDS, ...spec.WORD_PATCH_DIALOG_COMMANDS])
  for (const control of controls) {
    if (ids.has(control.id)) errors.push(`duplicate control id: ${control.id}`)
    ids.add(control.id)
    if (!spec.WORD_SOURCES[control.sourceKey]) errors.push(`${control.id}: missing source ${control.sourceKey}`)
    if (!['已点亮', '已接通', '占位', '不采用'].includes(control.status)) errors.push(`${control.id}: invalid status ${control.status}`)
    if (!control.interaction) errors.push(`${control.id}: missing Word interaction`)
    if (!control.atomId) errors.push(`${control.id}: missing atom id`)
    // 步骤 3 判定一致性：lit 必须真的产生语法补丁，wired 必须不产生。
    if (control.wiring === 'lit' && !patchCommands.has(control.command)) {
      errors.push(`${control.id}: lit but command ${control.command} does not write a syntax patch`)
    }
    if (control.wiring === 'wired' && patchCommands.has(control.command)) {
      errors.push(`${control.id}: wired but command ${control.command} writes a syntax patch`)
    }
    if (control.wiring && control.atomId === '—') errors.push(`${control.id}: wired control without atom`)
    if (control.wiring && !control.command) errors.push(`${control.id}: wired control without command`)
  }
  const basic = controls.filter((control) => control.basic)
  const lit = basic.filter((control) => control.wiring === 'lit')
  // 分母锁定：基础功能 105 条是任务书口径，任何收窄分母的改动都会在这里失败。
  if (basic.length !== 105) errors.push(`basic denominator drifted: ${basic.length}, expected 105`)
  const labels = spec.WORD_PANEL_TABS.map((tab) => tab.label).join(',')
  if (labels !== '开始,插入,布局,引用,审阅,视图') errors.push(`tab order drifted: ${labels}`)
  const placeholders = controls.filter((control) => control.status === '占位')
  if (controls.some((control) => control.status === '占位' && control.wiring)) {
    errors.push('a wired control is still rendered as a placeholder')
  }
  const placeholderSource = read('apps/desktop/src/renderer/src/shell/WordPlaceholderControl.tsx')
  if (!placeholderSource.includes('aria-disabled="true"')) errors.push('placeholder is not aria-disabled')
  if (/<(?:button|a|input|select|textarea)\b/.test(placeholderSource)) errors.push('placeholder renders an interactive element')
  if (/onClick|onMouseDown|onKeyDown/.test(placeholderSource)) errors.push('placeholder wires an event handler')
  const shell = read('apps/desktop/src/renderer/src/shell/ShellSkeleton.tsx')
  const backstage = read('apps/desktop/src/renderer/src/shell/WordBackstage.tsx')
  if (/data-testid=\{?`ts-skin-|data-testid=\{?`ts-mode-/.test(shell)) errors.push('topbar still exposes appearance shortcuts')
  for (const token of ['ts-settings-page', 'data-testid={`ts-skin-${skin.id}`}', 'data-testid={`ts-mode-${mode.id}`}']) {
    if (!backstage.includes(token)) errors.push(`Options is missing ${token}`)
  }
  if (!shell.includes('const tableContext = Boolean(ribbonState?.tableColumns)') || !shell.includes('ts-context-tab-table-design')) {
    errors.push('contextual table tabs are not conditional on real table context')
  }
  const home = read('apps/desktop/src/renderer/src/shell/RibbonHomeControls.tsx')
  if (!home.includes('role="combobox"') || !home.includes('ts-cmd-font-family-search')) errors.push('font combobox missing')
  if (/<select[^>]*data-testid="ts-cmd-font-family"/.test(home)) errors.push('font search and selection are split')
  const ribbon = read('packages/editor-host/src/typestory-ribbon.ts')
  if (ribbon.includes('FONT_FAMILIES')) errors.push('static font fallback still exported')
  const fontService = read('apps/desktop/src/main/typestory-fonts/service.ts')
  for (const token of ['readFontFamilies', 'scanFontDirectories', '字体服务不可用', "'.ttf'", "'.otf'", "'.ttc'"]) {
    if (!fontService.includes(token)) errors.push(`font service missing ${token}`)
  }
  const hook = read('packages/editor/src/app/use-typestory-ribbon.ts')
  for (const token of ['typestoryFonts', 'alignTypeStoryFontFamilies', 'tinymist.getResources', 'fontServiceStatusRef']) {
    if (!hook.includes(token)) errors.push(`font hook missing ${token}`)
  }
  const doc = read('docs/word-panel-spec.md')
  const rows = doc.split('\n').filter((line) => line.startsWith('| `') && line.split('|').length - 2 === 8).length
  if (rows !== controls.length) errors.push(`spec rows=${rows}, controls=${controls.length}`)
  const comparisonRows = doc.split('\n').filter((line) => /^\| \d\d \| x\d/.test(line)).length
  if (comparisonRows < 20) errors.push(`comparison rows=${comparisonRows}, expected>=20`)
  if (!doc.includes(`**真实点亮率：${lit.length} / ${basic.length} =`)) {
    errors.push('generated spec does not carry the real lighting rate')
  }
  for (const control of controls) {
    if (!doc.includes(`| \`${control.id}\` |`)) errors.push(`generated spec missing row for ${control.id}`)
  }
  if (errors.length) throw new Error(errors.slice(0, 30).join('\n'))
  return {
    controls: controls.length,
    basic: basic.length,
    lit: lit.length,
    wired: basic.filter((control) => control.wiring === 'wired').length,
    unlit: basic.filter((control) => !control.wiring).length,
    rate: ((lit.length / basic.length) * 100).toFixed(1),
    placeholders: placeholders.length,
    existing: controls.filter((control) => control.implementation === 'existing').length,
    rejected: controls.filter((control) => control.status === '不采用').length,
    comparisonRows,
    fakeButtons: 0
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = await verifyWordPanelSpec()
    console.log(`[word-panel] PASS controls=${result.controls} basic=${result.basic} lit=${result.lit} wired=${result.wired} unlit=${result.unlit} rate=${result.rate}% placeholders=${result.placeholders} existing=${result.existing} rejected=${result.rejected} comparisonRows=${result.comparisonRows} fakeButtons=${result.fakeButtons}`)
  } catch (error) {
    console.error(`[word-panel] FAIL\n${error instanceof Error ? error.message : String(error)}`)
    process.exit(1)
  }
}
