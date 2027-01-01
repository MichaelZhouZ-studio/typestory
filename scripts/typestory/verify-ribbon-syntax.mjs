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

// ---- v0.1.2 阶段二 结构化元素：纯函数语法变换与反查闭环 ----
function inversePlan(source, plan) {
  return {
    edits: plan.edits.map((edit) => ({
      startOffset: edit.startOffset,
      endOffset: edit.startOffset + edit.replacement.length,
      replacement: source.slice(edit.startOffset, edit.endOffset)
    })),
    selectionStartOffset: 0,
    selectionEndOffset: 0
  }
}

const structuredLoop = []
{
  // 表格：插入 3x3
  const plan = syntax.preparePureSyntaxCommand({
    source: base, startOffset: start, endOffset: start, kind: 'insertTable', value: '3x3'
  })
  assert(plan !== null, 'insertTable produced no plan')
  if (plan) {
    const patched = applyPlan(base, plan)
    assert(patched.includes('#table(\n  columns: 3,'), 'insertTable did not emit #table block: ' + patched)
    assert((patched.match(/\[Cell\]/g) ?? []).length === 9, 'insertTable 3x3 must emit 9 cells')
    assert(patched.includes('stroke: 0.5pt'), 'insertTable missing visible stroke')
    const state = syntax.inspectTypstTextContext({
      source: patched, startOffset: plan.selectionStartOffset, endOffset: plan.selectionEndOffset, revision: 1
    })
    assert(state.activeCommands.includes('insertTable'), 'insertTable readback failed: ' + JSON.stringify(state.activeCommands))
    assert(state.activeCommands.includes('setTableColumns:equal'), 'table columns readback failed: ' + JSON.stringify(state.activeCommands))
    structuredLoop.push({ kind: 'insertTable', readback: true })
    // 列宽轨迹：首列加宽
    const widen = syntax.preparePureSyntaxCommand({
      source: patched, startOffset: plan.selectionStartOffset, endOffset: plan.selectionStartOffset,
      kind: 'setTableColumns', value: 'first-wide'
    })
    assert(widen !== null, 'setTableColumns produced no plan')
    if (widen) {
      const widened = applyPlan(patched, widen)
      assert(widened.includes('columns: (2fr, 1fr, 1fr)'), 'setTableColumns first-wide failed: ' + widened)
      const widenedState = syntax.inspectTypstTextContext({
        source: widened, startOffset: widen.selectionStartOffset, endOffset: widen.selectionEndOffset, revision: 1
      })
      assert(widenedState.tableColumns === 'first-wide', 'table column kind readback failed: ' + widenedState.tableColumns)
      const lastWide = syntax.preparePureSyntaxCommand({
        source: widened, startOffset: widen.selectionStartOffset, endOffset: widen.selectionStartOffset,
        kind: 'setTableColumns', value: 'last-wide'
      })
      assert(lastWide && applyPlan(widened, lastWide).includes('columns: (1fr, 1fr, 2fr)'), 'setTableColumns last-wide failed')
      structuredLoop.push({ kind: 'setTableColumns', readback: true })
    }
    const restored = applyPlan(patched, inversePlan(base, plan))
    assert(restored === base, 'insertTable inverse patch did not restore source')
  }
  // 图片：插入 + 宽度改写
  const imageValue = JSON.stringify({ path: 'pixel.png', width: '50%' })
  const imagePlan = syntax.preparePureSyntaxCommand({
    source: base, startOffset: start, endOffset: start, kind: 'insertImage', value: imageValue
  })
  assert(imagePlan !== null, 'insertImage produced no plan')
  if (imagePlan) {
    const patched = applyPlan(base, imagePlan)
    assert(patched.includes('#image("pixel.png", width: 50%)'), 'insertImage syntax unexpected: ' + patched)
    const state = syntax.inspectTypstTextContext({
      source: patched, startOffset: imagePlan.selectionStartOffset, endOffset: imagePlan.selectionEndOffset, revision: 1
    })
    assert(state.activeCommands.includes('insertImage'), 'insertImage readback failed')
    assert(state.imageWidth === '50%', 'image width readback failed: ' + state.imageWidth)
    assert(state.activeCommands.includes('setImageWidth:50%'), 'image width active command missing')
    const resized = syntax.preparePureSyntaxCommand({
      source: patched, startOffset: imagePlan.selectionStartOffset, endOffset: imagePlan.selectionStartOffset,
      kind: 'setImageWidth', value: '75%'
    })
    assert(resized !== null, 'setImageWidth produced no plan')
    if (resized) {
      const next = applyPlan(patched, resized)
      assert(next.includes('width: 75%') && !next.includes('width: 50%'), 'setImageWidth did not rewrite width: ' + next)
      const resizedState = syntax.inspectTypstTextContext({
        source: next, startOffset: resized.selectionStartOffset, endOffset: resized.selectionEndOffset, revision: 1
      })
      assert(resizedState.imageWidth === '75%', 'resized width readback failed: ' + resizedState.imageWidth)
      structuredLoop.push({ kind: 'setImageWidth', readback: true })
    }
    structuredLoop.push({ kind: 'insertImage', readback: true })
  }
  // 运行时回归：底座 apply 后选区覆盖整个插入块（[edit.start, edit.end + replacement.length]），
  // 此时 setImageWidth / setTableColumns 必须按“选区与调用相交”解析，而不是只看折叠光标。
  {
    const imageInsert = syntax.preparePureSyntaxCommand({
      source: base, startOffset: start, endOffset: start, kind: 'insertImage', value: imageValue
    })
    assert(imageInsert !== null, 'block-selection image insert produced no plan')
    if (imageInsert) {
      const edit = imageInsert.edits[0]
      const blockStart = edit.startOffset
      const blockEnd = edit.startOffset + edit.replacement.length
      const patched = applyPlan(base, imageInsert)
      assert(patched.slice(blockStart, blockEnd) === edit.replacement, 'block selection fixture mismatch')
      assert(
        syntax.inspectTypstTextContext({ source: patched, startOffset: blockStart, endOffset: blockEnd, revision: 1 }).imageWidth === '50%',
        'block-selection image readback failed'
      )
      const resized = syntax.preparePureSyntaxCommand({
        source: patched, startOffset: blockStart, endOffset: blockEnd, kind: 'setImageWidth', value: '75%'
      })
      assert(resized !== null, 'setImageWidth must resolve an image covered by a non-collapsed selection')
      if (resized) {
        const next = applyPlan(patched, resized)
        assert(next.includes('width: 75%'), 'block-selection setImageWidth did not rewrite width')
        assert(
          syntax.inspectTypstTextContext({
            source: next, startOffset: resized.selectionStartOffset, endOffset: resized.selectionEndOffset, revision: 1
          }).imageWidth === '75%',
          'block-selection resized width readback failed'
        )
      }
    }
    const tableInsert = syntax.preparePureSyntaxCommand({
      source: base, startOffset: start, endOffset: start, kind: 'insertTable', value: '2x2'
    })
    assert(tableInsert !== null, 'block-selection table insert produced no plan')
    if (tableInsert) {
      const edit = tableInsert.edits[0]
      const blockStart = edit.startOffset
      const blockEnd = edit.startOffset + edit.replacement.length
      const patched = applyPlan(base, tableInsert)
      const widened = syntax.preparePureSyntaxCommand({
        source: patched, startOffset: blockStart, endOffset: blockEnd, kind: 'setTableColumns', value: 'last-wide'
      })
      assert(widened !== null, 'setTableColumns must resolve a table covered by a non-collapsed selection')
      if (widened) {
        const next = applyPlan(patched, widened)
        assert(next.includes('columns: (1fr, 2fr)'), 'block-selection setTableColumns failed: ' + next)
        assert(
          syntax.inspectTypstTextContext({
            source: next, startOffset: widened.selectionStartOffset, endOffset: widened.selectionEndOffset, revision: 1
          }).tableColumns === 'last-wide',
          'block-selection table column readback failed'
        )
      }
    }
  }
  // 题注：选区包裹成 figure
  const captionPlan = syntax.preparePureSyntaxCommand({
    source: base, startOffset: start, endOffset: end, kind: 'insertFigureCaption', value: '图 1'
  })
  assert(captionPlan !== null, 'insertFigureCaption produced no plan')
  if (captionPlan) {
    const patched = applyPlan(base, captionPlan)
    assert(patched.includes('#figure([Hello TypeStory], caption: [图 1])'), 'caption syntax unexpected: ' + patched)
    const state = syntax.inspectTypstTextContext({
      source: patched, startOffset: captionPlan.selectionStartOffset, endOffset: captionPlan.selectionEndOffset, revision: 1
    })
    assert(state.activeCommands.includes('insertFigureCaption'), 'figure caption readback missing')
    assert(state.figureCaption === '图 1', 'figure caption text readback failed: ' + state.figureCaption)
    const restored = applyPlan(patched, inversePlan(base, captionPlan))
    assert(restored === base, 'caption inverse patch did not restore source')
    structuredLoop.push({ kind: 'insertFigureCaption', readback: true })
  }
}

// 结构化元素反查（底座 insert-menu 原子产物 + 纯函数产物）
const structuredReadback = [
  { name: 'footnote', source: '#footnote[Note]', offset: 11, expected: 'insertFootnote' },
  { name: 'link', source: '#link("https://")[text]', offset: 21, expected: 'insertLink' },
  { name: 'reference', source: 'See @intro for', offset: 7, expected: 'insertReference' },
  { name: 'label', source: 'Text <sec:intro>', offset: 8, expected: 'insertLabel' },
  { name: 'outline', source: '#outline()', offset: 4, expected: 'insertToc' },
  { name: 'math-inline', source: '$x + y$', offset: 2, expected: 'insertMath:inline' },
  { name: 'math-block', source: '$ x + y $', offset: 3, expected: 'insertMath:block' },
  { name: 'figure', source: '#figure([Hello], caption: [图 1])', offset: 11, expected: 'insertFigureCaption' },
  { name: 'image', source: '#image("a.png", width: 60%)', offset: 6, expected: 'setImageWidth:60%' },
  { name: 'table', source: '#table(\n  columns: (1fr, 2fr),\n  [A], [B],\n)', offset: 15, expected: 'setTableColumns:last-wide' }
]
for (const item of structuredReadback) {
  const state = syntax.inspectTypstTextContext({
    source: item.source, startOffset: item.offset, endOffset: item.offset, revision: 1
  })
  assert(state.activeCommands.includes(item.expected), `structured readback failed for ${item.name}: ${JSON.stringify(state.activeCommands)}`)
}
const inlineMathState = syntax.inspectTypstTextContext({ source: '$x + y$', startOffset: 2, endOffset: 2, revision: 1 })
assert(inlineMathState.activeCommands.includes('insertMath'), 'insertMath active command missing')
// 选区覆盖整块（底座 apply 后选区扩展为整段替换结果）时，行内 / 块级公式仍须反查正确
const inlineCovered = syntax.inspectTypstTextContext({ source: 'ab\n$Hello TypeS$\ncd', startOffset: 2, endOffset: 16, revision: 1 })
assert(inlineCovered.activeCommands.includes('insertMath:inline'), 'covered inline math readback failed: ' + JSON.stringify(inlineCovered.activeCommands))
const blockCoveredSource = 'ab\n$ Hello TypeS $\ncd'
const blockCovered = syntax.inspectTypstTextContext({ source: blockCoveredSource, startOffset: 2, endOffset: 18, revision: 1 })
assert(blockCovered.activeCommands.includes('insertMath:block'), 'covered block math readback failed: ' + JSON.stringify(blockCovered.activeCommands))
const insideBlock = syntax.inspectTypstTextContext({ source: blockCoveredSource, startOffset: 7, endOffset: 12, revision: 1 })
assert(insideBlock.activeCommands.includes('insertMath:block'), 'inside block math readback failed: ' + JSON.stringify(insideBlock.activeCommands))

// 结构化元素非法输入必须拒绝（不产生语法补丁）
const badStructured = [
  { kind: 'insertTable', value: '0x3' },
  { kind: 'insertTable', value: '3x11' },
  { kind: 'insertTable', value: 'abc' },
  { kind: 'setTableColumns', value: 'weird' },
  { kind: 'insertImage', value: 'not-json' },
  { kind: 'insertImage', value: JSON.stringify({ path: '', width: '50%' }) },
  { kind: 'insertImage', value: JSON.stringify({ path: 'a"b.png', width: '50%' }) },
  { kind: 'insertImage', value: JSON.stringify({ path: 'a.png', width: '33%' }) },
  { kind: 'setImageWidth', value: '33%' },
  { kind: 'insertFigureCaption', value: '' },
  { kind: 'insertFigureCaption', value: 'bad]caption' },
  { kind: 'insertFigureCaption', value: 'line1\nline2' }
]
for (const bad of badStructured) {
  assert(syntax.preparePureSyntaxCommand({
    source: base, startOffset: start, endOffset: end, kind: bad.kind, value: bad.value
  }) === null, `invalid structured input accepted: ${bad.kind}=${JSON.stringify(bad.value)}`)
}
// setTableColumns / setImageWidth 在没有对应上下文时不产生补丁
assert(syntax.preparePureSyntaxCommand({ source: base, startOffset: start, endOffset: start, kind: 'setTableColumns', value: 'equal' }) === null, 'setTableColumns outside table must be rejected')
assert(syntax.preparePureSyntaxCommand({ source: base, startOffset: start, endOffset: start, kind: 'setImageWidth', value: '50%' }) === null, 'setImageWidth outside image must be rejected')

// 页面级纯函数语法闭环（v0.1.3 阶段二）：页边距 / 纸张布局 / 文档标题 / include
const pageLoop = []
{
  const marginPlan = syntax.preparePureSyntaxCommand({ source: base, startOffset: start, endOffset: end, kind: 'setPageMargin', value: '36pt' })
  assert(marginPlan && applyPlan(base, marginPlan).includes('margin: 36pt'), 'setPageMargin patch failed')
  const marginRestored = applyPlan(applyPlan(base, marginPlan), inversePlan(base, marginPlan))
  assert(marginRestored === base, 'setPageMargin inverse failed')
  const layoutPlan = syntax.preparePureSyntaxCommand({ source: base, startOffset: start, endOffset: end, kind: 'setPageLayout', value: 'a4-landscape' })
  assert(layoutPlan && applyPlan(base, layoutPlan).includes('width: 297pt, height: 210pt'), 'setPageLayout patch failed')
  const titlePlan = syntax.preparePureSyntaxCommand({ source: base, startOffset: start, endOffset: end, kind: 'setDocumentTitle', value: 'Typk Doc Title' })
  assert(titlePlan && applyPlan(base, titlePlan).includes('#set document(title: "Typk Doc Title")'), 'setDocumentTitle patch failed')
  const includePlan = syntax.preparePureSyntaxCommand({ source: base, startOffset: start, endOffset: end, kind: 'insertInclude', value: 'chapter.typ' })
  assert(includePlan && applyPlan(base, includePlan).includes('#include "chapter.typ"'), 'insertInclude patch failed')
  const pageSource = '#set page(margin: 36pt, paper: "a4")\n#set document(title: "Typk Doc Title")\n#include "chapter.typ"\nHello'
  const pageState = syntax.inspectTypstTextContext({
    source: pageSource, startOffset: pageSource.length, endOffset: pageSource.length, revision: 1
  })
  assert(pageState.pageMargin === '36pt' && pageState.pageLayout === 'a4' && pageState.documentTitle === 'Typk Doc Title', 'page-level readback failed')
  assert(['setPageMargin', 'setPageLayout', 'setDocumentTitle', 'insertInclude'].every((key) => pageState.activeCommands.includes(key)), 'page-level activeCommands readback missing')
  for (const bad of [
    { kind: 'setPageMargin', value: '36px' },
    { kind: 'setPageLayout', value: 'unknown-paper' },
    { kind: 'setDocumentTitle', value: 'line1\nline2' },
    { kind: 'insertInclude', value: '../escape.typ' }
  ]) {
    assert(syntax.preparePureSyntaxCommand({ source: base, startOffset: start, endOffset: end, kind: bad.kind, value: bad.value }) === null,
      `invalid page-level input accepted: ${bad.kind}=${JSON.stringify(bad.value)}`)
  }
  pageLoop.push({ kind: 'setPageMargin', readback: true }, { kind: 'setPageLayout', readback: true },
    { kind: 'setDocumentTitle', readback: true }, { kind: 'insertInclude', readback: true })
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
  structuredCases: structuredLoop.length,
  structuredReadback: structuredReadback.length,
  pageCases: pageLoop.length,
  failures
}
writeFileSync(join(outDir, 'ribbon-syntax.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8')
console.log(`[ribbon-syntax] ${summary.ok ? 'PASS' : 'FAIL'} closedLoop=${summary.syntaxCases} readback=${summary.readbackCases} structured=${summary.structuredCases} structuredReadback=${summary.structuredReadback}`)
if (failures.length) {
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
