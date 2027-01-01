#!/usr/bin/env node
/**
 * TypeStory 文本/段落纯函数语法变换闭环验证（BSL 1.1，v0.1.1 阶段二）。
 * 并入既有 component.shell-ssr 阶段，不新增 verify:all 阶段。
 * 校验：按钮命令 → 纯函数语法补丁 → 应用后源码 → 反查按钮态 → 撤销可逆。
 */
import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const outDir = join(repoRoot, 'e2e-artifacts', 'shell-ssr')
mkdirSync(outDir, { recursive: true })
const outfile = join(outDir, 'ribbon-syntax.cjs')

await build({
  absWorkingDir: repoRoot,
  entryPoints: [join(repoRoot, 'packages', 'editor-host', 'src', 'typestory-ribbon-syntax.ts')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node22',
  logLevel: 'silent'
})

const require = createRequire(import.meta.url)
const syntax = require(outfile)
const ribbonContract = readFileSync(
  join(repoRoot, 'packages', 'editor-host', 'src', 'typestory-ribbon.ts'), 'utf8'
)
const failures = []
function assert(condition, message) {
  if (!condition) failures.push(message)
}

function applyPlan(source, plan) {
  let output = source
  for (const edit of [...plan.edits].sort((a, b) => b.startOffset - a.startOffset)) {
    output = output.slice(0, edit.startOffset) + edit.replacement + output.slice(edit.endOffset)
  }
  return output
}

const base = [
  '#set page(width: 420pt, height: 260pt, margin: 24pt)',
  '#set text(size: 20pt)',
  '= TypeStory 叙页',
  '',
  'Hello TypeStory editable text.',
  ''
].join('\n')
const start = base.indexOf('Hello TypeStory')
const end = start + 'Hello TypeStory'.length

const cases = [
  { kind: 'setFontFamily', value: 'Noto Serif CJK SC', expect: '#text(font: "Noto Serif CJK SC")[' },
  { kind: 'setFontSize', value: '24pt', expect: '#text(size: 24pt)[' },
  { kind: 'setFontWeight', value: 'bold', expect: '#text(weight: "bold")[' },
  { kind: 'setTextAlign', value: 'center', expect: '#align(center)[' },
  { kind: 'setTextAlign', value: 'justify', expect: '#set par(justify: true)' },
  { kind: 'setParagraphLineSpacing', value: '1.5em', expect: '#set par(leading: 1.5em)' },
  { kind: 'setParagraphSpacing', value: '1em', expect: '#set par(spacing: 1em)' }
]

const closedLoop = []
for (const item of cases) {
  const plan = syntax.preparePureSyntaxCommand({
    source: base, startOffset: start, endOffset: end, kind: item.kind, value: item.value
  })
  assert(plan !== null, `no plan for ${item.kind}=${item.value}`)
  if (!plan) continue
  const patched = applyPlan(base, plan)
  assert(patched.includes(item.expect), `${item.kind} did not produce expected syntax: ${patched}`)
  const state = syntax.inspectTypstTextContext({
    source: patched,
    startOffset: plan.selectionStartOffset,
    endOffset: plan.selectionEndOffset,
    revision: 1
  })
  assert(
    state.activeCommands.includes(`${item.kind}:${item.value}`),
    `${item.kind} button state did not read back: ${JSON.stringify(state.activeCommands)}`
  )
  // 纯变换可逆：按计划逆向应用恢复原文
  const restored = applyPlan(patched, {
    edits: plan.edits.map((edit) => ({
      startOffset: edit.startOffset,
      endOffset: edit.startOffset + edit.replacement.length,
      replacement: base.slice(edit.startOffset, edit.endOffset)
    })),
    selectionStartOffset: start,
    selectionEndOffset: end
  })
  assert(restored === base, `${item.kind} inverse patch did not restore source`)
  closedLoop.push({ kind: item.kind, value: item.value, syntax: item.expect, readback: true, reversible: true })
}

// 就地更新行距 / 段距，避免重复 #set par 堆叠
const once = applyPlan(base, syntax.preparePureSyntaxCommand({
  source: base, startOffset: start, endOffset: end,
  kind: 'setParagraphLineSpacing', value: '1.5em'
}))
const twice = applyPlan(once, syntax.preparePureSyntaxCommand({
  source: once, startOffset: start, endOffset: end,
  kind: 'setParagraphLineSpacing', value: '2em'
}))
assert((twice.match(/#set par\(leading:/g) ?? []).length === 1, 'line spacing should update in place')
assert(twice.includes('#set par(leading: 2em)'), 'line spacing in-place update failed')

// 选区反查：行内样式、标题、列表
const inspectCases = [
  { name: 'strong', source: '*你好中文*', offset: 2, expected: 'toggleStrong' },
  { name: 'strong-call', source: 'Hello #strong[中文] world', offset: 15, expected: 'toggleStrong' },
  { name: 'text-fill', source: '#text(fill: rgb("#0969da"))[中文]', offset: 28, expected: 'setTextAlign:left' },
  { name: 'emphasis', source: '_你好中文_', offset: 2, expected: 'toggleEmphasis' },
  { name: 'raw', source: '`let x = 1`', offset: 3, expected: 'toggleRaw' },
  { name: 'underline', source: '#underline[你好中文]', offset: 11, expected: 'toggleUnderline' },
  { name: 'highlight', source: '#highlight[你好中文]', offset: 11, expected: 'toggleHighlight' },
  { name: 'strike', source: '#strike[你好中文]', offset: 9, expected: 'toggleStrikethrough' },
  { name: 'superscript', source: '#super[2]', offset: 8, expected: 'toggleSuperscript' },
  { name: 'subscript', source: '#sub[2]', offset: 6, expected: 'toggleSubscript' },
  { name: 'heading2', source: '== 二级标题', offset: 4, expected: 'setHeading2' },
  { name: 'bullet', source: '- 列表项', offset: 3, expected: 'setBulletList' },
  { name: 'numbered', source: '1. 列表项', offset: 4, expected: 'setNumberedList' },
  { name: 'justify', source: '#set par(justify: true)\n正文', offset: 24, expected: 'setTextAlign:justify' }
]
for (const item of inspectCases) {
  const state = syntax.inspectTypstTextContext({
    source: item.source, startOffset: item.offset, endOffset: item.offset, revision: 1
  })
  assert(state.activeCommands.includes(item.expected), `readback failed for ${item.name}: ${JSON.stringify(state.activeCommands)}`)
}

const colorState = syntax.inspectTypstTextContext({
  source: '#text(fill: rgb("#0969da"))[中文]', startOffset: 28, endOffset: 28, revision: 1
})
assert(colorState.textColor === '#0969da', `text color readback failed: ${colorState.textColor}`)
assert(colorState.activeCommands.includes('setTextColor:#0969da'), 'text color active command missing')

// FontBook 字体：真实本机家族名可写入语法补丁；危险/非法名称拒绝（v0.1.2 P0-4A）
const installedFont = 'Microsoft YaHei'
const fontPlan = syntax.preparePureSyntaxCommand({
  source: base, startOffset: start, endOffset: end, kind: 'setFontFamily', value: installedFont
})
assert(fontPlan !== null, 'installed font family was rejected')
if (fontPlan) {
  const patched = applyPlan(base, fontPlan)
  assert(patched.includes('#text(font: "' + installedFont + '")['), 'font patch unexpected: ' + patched)
  const state = syntax.inspectTypstTextContext({
    source: patched,
    startOffset: fontPlan.selectionStartOffset,
    endOffset: fontPlan.selectionEndOffset,
    revision: 1
  })
  assert(state.activeCommands.includes('setFontFamily:' + installedFont), 'font readback failed: ' + JSON.stringify(state.activeCommands))
}
for (const bad of ['', '   ', 'Bad"Name', 'Bad\nName', 'A'.repeat(129)]) {
  assert(syntax.preparePureSyntaxCommand({
    source: base, startOffset: start, endOffset: end, kind: 'setFontFamily', value: bad
  }) === null, 'invalid font family accepted: ' + JSON.stringify(bad))
}

// 非法输入必须拒绝（不产生语法补丁）
assert(syntax.preparePureSyntaxCommand({ source: base, startOffset: 0, endOffset: 3, kind: 'setFontSize', value: '99pt' }) === null, 'invalid size accepted')
assert(syntax.preparePureSyntaxCommand({ source: base, startOffset: -1, endOffset: 3, kind: 'setFontSize', value: '12pt' }) === null, 'negative offset accepted')
assert(syntax.preparePureSyntaxCommand({ source: base, startOffset: 0, endOffset: base.length + 1, kind: 'setFontSize', value: '12pt' }) === null, 'out-of-bounds offset accepted')
assert(!/matchMedia|document\.|window\./.test(readFileSync(join(repoRoot, 'packages', 'editor-host', 'src', 'typestory-ribbon-syntax.ts'), 'utf8')), 'syntax transform must be pure')
assert(!/sourceComposition|plainTextModel|richTextModel/.test(ribbonContract), 'ribbon contract must not carry a second document model')

const summary = {
  ok: failures.length === 0,
  syntaxCases: closedLoop.length,
  readbackCases: inspectCases.length,
  failures
}
writeFileSync(join(outDir, 'ribbon-syntax.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8')
console.log(`[ribbon-syntax] ${summary.ok ? 'PASS' : 'FAIL'} closedLoop=${summary.syntaxCases} readback=${summary.readbackCases}`)
if (failures.length) {
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
