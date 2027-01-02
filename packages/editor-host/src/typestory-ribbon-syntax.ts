/**
 * TypeStory 自有代码（BSL 1.1，见仓库根 LICENSE）。
 *
 * 文本 / 段落 / 结构化元素的纯函数 Typst 语法变换与选区反查
 * （v0.1.1 阶段二文本段落；v0.1.2 阶段二结构化元素）。
 * 输入只有「Typst 源码 + 选区偏移 + 命令」，输出只有 SourceCommandPlan 或按钮态，
 * 不保存第二份富文本模型、不接触 CSS 排版引擎、不改 Tylina 编译通路。
 *
 * 结构化元素中 link / footnote / reference / label / outline / math 的插入形状
 * 与底座 `packages/editor/src/editor/insert-menu.ts` 的 createInsertMenuEdit 一致，
 * 由 use-typestory-ribbon.ts 直接调用该底座原子；本模块补齐底座没有的
 * table 尺寸 / table 列宽轨迹 / image 插入 / image 宽度 / figure 题注。
 */
import type { SourceCommandPlan } from '@tylina/document-intelligence'
import {
  IMAGE_WIDTHS,
  TABLE_COLUMN_TRACKS,
  isPlausibleCaption,
  isPlausibleFontFamilyName,
  parseTableSize,
  parseTypeStoryImageInsert,
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_SPACINGS,
  PARAGRAPH_SPACINGS,
  TEXT_ALIGNMENTS,
  type TypeStoryRibbonState,
  type TypeStorySyntaxCommand
} from './typestory-ribbon'

/** 本模块覆盖的纯函数变换命令：文本/段落 + 底座 no 等价原子的结构化元素。 */
export type TypeStoryPureCommand =
  | TypeStorySyntaxCommand
  | 'insertTable'
  | 'setTableColumns'
  | 'insertImage'
  | 'setImageWidth'
  | 'insertFigureCaption'
  | 'setPageMargin'
  | 'setPageLayout'
  | 'setDocumentTitle'
  | 'insertInclude'

const SYNTAX_VALUE_ALLOWLISTS: Record<
  Exclude<TypeStorySyntaxCommand, 'setFontFamily'>,
  readonly string[]
> = {
  setFontSize: FONT_SIZES,
  setFontWeight: FONT_WEIGHTS,
  setTextAlign: TEXT_ALIGNMENTS,
  setParagraphLineSpacing: LINE_SPACINGS,
  setParagraphSpacing: PARAGRAPH_SPACINGS
}

interface SyntaxRequest {
  source: string
  startOffset: number
  endOffset: number
  kind: TypeStoryPureCommand
  value: string
}

export function escapeTypstString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

function isValidOffsets(source: string, startOffset: number, endOffset: number): boolean {
  return (
    Number.isSafeInteger(startOffset) &&
    Number.isSafeInteger(endOffset) &&
    startOffset >= 0 &&
    endOffset >= startOffset &&
    endOffset <= source.length
  )
}

export function paragraphStartOffset(source: string, offset: number): number {
  let index = Math.min(offset, source.length)
  while (index > 0 && source[index - 1] !== '\n') index -= 1
  return index
}

/**
 * 在当前段落起始处插入或就地更新 `#set par(<key>: <value>)`。
 * 与 Word 段落级设置对齐；仍是纯 Typst 语法补丁。
 */
function upsertParagraphSetting(
  source: string,
  atOffset: number,
  key: 'leading' | 'spacing' | 'justify',
  value: string
): SourceCommandPlan {
  const lineStart = paragraphStartOffset(source, atOffset)
  const lineEndIndex = source.indexOf('\n', lineStart)
  const lineEnd = lineEndIndex === -1 ? source.length : lineEndIndex
  const line = source.slice(lineStart, lineEnd)
  const pattern = new RegExp(`(#set\\s+par\\([^)\\n]*\\b${key}:\\s*)([^),\\n]+)`)
  const match = pattern.exec(line)
  if (match && match.index !== undefined) {
    const editStart = lineStart + match.index + match[1].length
    const editEnd = editStart + match[2].length
    const delta = value.length - match[2].length
    return {
      edits: [{ startOffset: editStart, endOffset: editEnd, replacement: value }],
      selectionStartOffset: clampShift(atOffset, editStart, editEnd, delta),
      selectionEndOffset: clampShift(atOffset, editStart, editEnd, delta)
    }
  }
  const rule = `#set par(${key}: ${value})\n`
  return {
    edits: [{ startOffset: lineStart, endOffset: lineStart, replacement: rule }],
    selectionStartOffset: atOffset + rule.length,
    selectionEndOffset: atOffset + rule.length
  }
}

export function clampShift(offset: number, editStart: number, editEnd: number, delta: number): number {
  if (offset <= editStart) return offset
  if (offset >= editEnd) return offset + delta
  return editStart + delta
}

function wrapWithFunction(
  request: SyntaxRequest,
  callPrefix: string
): SourceCommandPlan {
  const inner = request.source.slice(request.startOffset, request.endOffset)
  const replacement = `${callPrefix}[${inner}]`
  const caretStart = request.startOffset + callPrefix.length + 1
  return {
    edits: [{
      startOffset: request.startOffset,
      endOffset: request.endOffset,
      replacement
    }],
    selectionStartOffset: caretStart,
    selectionEndOffset: caretStart + inner.length
  }
}

/** 块级插入：不在行首/行尾时自动补换行，选区落在块内相对位置。 */
export function insertBlockPlan(
  source: string,
  startOffset: number,
  endOffset: number,
  block: string,
  caretOffsetInBlock: number,
  caretLength = 0
): SourceCommandPlan {
  const prefix = startOffset > 0 && source[startOffset - 1] !== '\n' ? '\n' : ''
  const suffix = endOffset < source.length && source[endOffset] !== '\n' ? '\n' : ''
  const caret = startOffset + prefix.length + caretOffsetInBlock
  return {
    edits: [{ startOffset, endOffset, replacement: `${prefix}${block}${suffix}` }],
    selectionStartOffset: caret,
    selectionEndOffset: caret + caretLength
  }
}

function buildTableBlock(rows: number, cols: number): { text: string; firstCellOffset: number } {
  const lines = ['#table(', `  columns: ${cols},`, '  stroke: 0.5pt,']
  for (let row = 0; row < rows; row += 1) {
    const cells = Array.from({ length: cols }, () => '[Cell]').join(', ')
    lines.push(`  ${cells},`)
  }
  lines.push(')')
  const text = lines.join('\n')
  return { text, firstCellOffset: text.indexOf('Cell') }
}

function splitTopLevelTracks(inner: string): string[] {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const ch of inner) {
    if (ch === '(') depth += 1
    else if (ch === ')') depth -= 1
    if (ch === ',' && depth === 0) {
      parts.push(current.trim())
      current = ''
      continue
    }
    current += ch
  }
  if (current.trim().length > 0) parts.push(current.trim())
  return parts.filter((part) => part.length > 0)
}

function trackWeight(track: string): number {
  const match = /^([0-9.]+)(fr|pt|mm|cm|in|%)?$/.exec(track)
  return match ? Number.parseFloat(match[1]) : Number.NaN
}

function trackKindOf(tracks: string[]): string {
  if (tracks.length === 0) return ''
  const normalized = tracks.map((track) => track.replace(/\s+/g, ''))
  if (normalized.every((track) => track === normalized[0])) return 'equal'
  const firstWeight = trackWeight(normalized[0])
  const lastWeight = trackWeight(normalized[normalized.length - 1])
  if (normalized.length === 2) {
    if (firstWeight > lastWeight) return 'first-wide'
    if (lastWeight > firstWeight) return 'last-wide'
    return 'custom'
  }
  const tail = normalized.slice(1)
  if (tail.every((track) => track === tail[0]) && firstWeight > trackWeight(tail[0])) return 'first-wide'
  const head = normalized.slice(0, -1)
  if (head.every((track) => track === head[0]) && lastWeight > trackWeight(head[0])) return 'last-wide'
  return 'custom'
}

function rewriteTableColumns(
  source: string,
  startOffset: number,
  endOffset: number,
  mode: string
): SourceCommandPlan | null {
  const call = findEnclosingArgsCall(source, startOffset, ['table'], endOffset)
  if (!call) return null
  const match = /(columns\s*:\s*)/.exec(call.args)
  if (!match || match.index === undefined) return null
  const exprStart = match.index + match[1].length
  let exprEnd = exprStart
  if (call.args[exprStart] === '(') {
    let depth = 0
    while (exprEnd < call.args.length) {
      const ch = call.args[exprEnd]
      if (ch === '(') depth += 1
      else if (ch === ')') {
        depth -= 1
        exprEnd += 1
        if (depth === 0) break
        continue
      }
      exprEnd += 1
    }
  } else {
    while (exprEnd < call.args.length && call.args[exprEnd] !== ',' && call.args[exprEnd] !== '\n') {
      exprEnd += 1
    }
    while (exprEnd > exprStart && /\s/.test(call.args[exprEnd - 1])) exprEnd -= 1
  }
  const expr = call.args.slice(exprStart, exprEnd).trim()
  let count = 0
  if (/^\d+$/.test(expr)) count = Number.parseInt(expr, 10)
  else if (expr.startsWith('(') && expr.endsWith(')')) {
    count = splitTopLevelTracks(expr.slice(1, -1)).length
  }
  if (count < 1 || count > 24) return null
  const tracks = Array.from({ length: count }, (_, index) => {
    if (mode === 'first-wide' && index === 0) return '2fr'
    if (mode === 'last-wide' && index === count - 1) return '2fr'
    return '1fr'
  })
  const tuple = `(${tracks.join(', ')})`
  const editStart = call.argsStart + exprStart
  const editEnd = call.argsStart + exprEnd
  const delta = tuple.length - (editEnd - editStart)
  return {
    edits: [{ startOffset: editStart, endOffset: editEnd, replacement: tuple }],
    selectionStartOffset: clampShift(startOffset, editStart, editEnd, delta),
    selectionEndOffset: clampShift(endOffset, editStart, editEnd, delta)
  }
}

function rewriteImageWidth(
  source: string,
  startOffset: number,
  endOffset: number,
  width: string
): SourceCommandPlan | null {
  const call = findEnclosingArgsCall(source, startOffset, ['image'], endOffset)
  if (!call) return null
  const match = /(width\s*:\s*)([^,)\n]+)/.exec(call.args)
  if (match && match.index !== undefined) {
    const editStart = call.argsStart + match.index + match[1].length
    const editEnd = editStart + match[2].length
    const delta = width.length - match[2].length
    return {
      edits: [{ startOffset: editStart, endOffset: editEnd, replacement: width }],
      selectionStartOffset: clampShift(startOffset, editStart, editEnd, delta),
      selectionEndOffset: clampShift(endOffset, editStart, editEnd, delta)
    }
  }
  const insertAt = call.argsEnd
  return {
    edits: [{ startOffset: insertAt, endOffset: insertAt, replacement: `, width: ${width}` }],
    selectionStartOffset: startOffset + (startOffset >= insertAt ? `, width: ${width}`.length : 0),
    selectionEndOffset: endOffset + (endOffset >= insertAt ? `, width: ${width}`.length : 0)
  }
}

function insertFigureCaptionPlan(request: SyntaxRequest): SourceCommandPlan | null {
  const caption = request.value.trim()
  if (!isPlausibleCaption(caption)) return null
  const inner = request.source.slice(request.startOffset, request.endOffset)
  if (inner.length > 0) {
    const prefix = '#figure(['
    const suffix = `], caption: [${caption}])`
    const replacement = `${prefix}${inner}${suffix}`
    const caretStart = request.startOffset + prefix.length
    return {
      edits: [{ startOffset: request.startOffset, endOffset: request.endOffset, replacement }],
      selectionStartOffset: caretStart,
      selectionEndOffset: caretStart + inner.length
    }
  }
  const block = `#figure([图], caption: [${caption}])`
  return insertBlockPlan(
    request.source,
    request.startOffset,
    request.endOffset,
    block,
    block.indexOf('图'),
    1
  )
}

const PAGE_MARGIN_PRESETS: Readonly<Record<string, string>> = {
  narrow: '14pt',
  normal: '24pt',
  wide: '36pt'
}
const PAGE_LAYOUT_PRESETS: Readonly<Record<string, string>> = {
  a4: 'paper: "a4"',
  'a4-landscape': 'width: 297pt, height: 210pt',
  'us-letter': 'paper: "us-letter"',
  portrait: 'paper: "a4"',
  landscape: 'width: 297pt, height: 210pt',
  letter: 'paper: "us-letter"'
}

/** 在前导区就地更新或新增 `#set page(...)` / `#set document(...)` 字段。 */
export function upsertPreambleSetting(
  source: string,
  target: 'page' | 'document',
  key: string,
  value: string
): SourceCommandPlan {
  const pattern = new RegExp(`(#set\\s+${target}\\([^)\\n]*\\b${key}:\\s*)([^),\\n]+)`)
  const match = pattern.exec(source)
  if (match && match.index !== undefined) {
    const editStart = match.index + match[1].length
    const editEnd = editStart + match[2].length
    const caret = editStart + value.length
    return {
      edits: [{ startOffset: editStart, endOffset: editEnd, replacement: value }],
      selectionStartOffset: caret,
      selectionEndOffset: caret
    }
  }
  const lineStartMatch = new RegExp(`#set\\s+${target}\\([^\\n]*\\)\\n`).exec(source)
  const lineStart = lineStartMatch ? lineStartMatch.index + lineStartMatch[0].length : 0
  const rule = `#set ${target}(${key}: ${value})\n`
  return {
    edits: [{ startOffset: lineStart, endOffset: lineStart, replacement: rule }],
    selectionStartOffset: lineStart + rule.length,
    selectionEndOffset: lineStart + rule.length
  }
}

/** 就地合并 `#set page(...)` 的纸张/尺寸参数，保留 margin 等既有字段。 */
function upsertPageLayout(source: string, args: string): SourceCommandPlan {
  const rule = /#set\s+page\(([^)\n]*)\)/g
  let last: RegExpExecArray | null = null
  let match: RegExpExecArray | null
  while ((match = rule.exec(source)) !== null) last = match
  const parsePairs = (text: string): [string, string][] =>
    [...text.matchAll(/([a-zA-Z_]+)\s*:\s*([^,)]+)/g)].map((item) => [item[1], item[2].trim()])
  const kept = last ? parsePairs(last[1]).filter(([key]) => !['paper', 'width', 'height', 'flipped'].includes(key)) : []
  const merged = [...kept, ...parsePairs(args)]
  const replacement = `#set page(${merged.map(([key, value]) => `${key}: ${value}`).join(', ')})`
  if (last && last.index !== undefined) {
    const end = last.index + last[0].length
    return {
      edits: [{ startOffset: last.index, endOffset: end, replacement }],
      selectionStartOffset: last.index + replacement.length,
      selectionEndOffset: last.index + replacement.length
    }
  }
  const inserted = `${replacement}\n`
  return {
    edits: [{ startOffset: 0, endOffset: 0, replacement: inserted }],
    selectionStartOffset: inserted.length,
    selectionEndOffset: inserted.length
  }
}

/**
 * 纯函数：(Typst 源码, 选区, 命令) → SourceCommandPlan。
 * 返回 null 表示命令取值不合法或偏移越界；不产生任何副作用。
 */
export function preparePureSyntaxCommand(request: SyntaxRequest): SourceCommandPlan | null {
  const { source, startOffset, endOffset, kind, value } = request
  if (!isValidOffsets(source, startOffset, endOffset)) return null

  switch (kind) {
    case 'setPageMargin': {
      const margin = PAGE_MARGIN_PRESETS[value] ?? (value.endsWith('pt') && Number.parseFloat(value) > 0 ? value : null)
      if (!margin) return null
      return upsertPreambleSetting(source, 'page', 'margin', margin)
    }
    case 'setPageLayout': {
      const preset = PAGE_LAYOUT_PRESETS[value]
      if (!preset) return null
      return upsertPageLayout(source, preset)
    }
    case 'setDocumentTitle': {
      if (!value || value.length > 200 || /[\r\n]/.test(value)) return null
      return upsertPreambleSetting(source, 'document', 'title', `"${escapeTypstString(value)}"`)
    }
    case 'insertInclude': {
      const rel = value.trim()
      if (!rel || rel.length > 240 || rel.startsWith('/') || rel.includes('\\') || rel.includes('..') || /[\r\n"]/.test(rel)) return null
      const block = `#include "${rel}"`
      return insertBlockPlan(source, startOffset, endOffset, block, block.length, 0)
    }
    case 'insertTable': {
      const size = parseTableSize(value)
      if (!size) return null
      const { text, firstCellOffset } = buildTableBlock(size.rows, size.cols)
      return insertBlockPlan(source, startOffset, endOffset, text, firstCellOffset, 4)
    }
    case 'setTableColumns':
      if (!(TABLE_COLUMN_TRACKS as readonly string[]).includes(value)) return null
      return rewriteTableColumns(source, startOffset, endOffset, value)
    case 'insertImage': {
      const parsed = parseTypeStoryImageInsert(value)
      if (!parsed) return null
      const block = `#image("${escapeTypstString(parsed.path)}", width: ${parsed.width})`
      return insertBlockPlan(source, startOffset, endOffset, block, block.indexOf('(') + 1, 0)
    }
    case 'setImageWidth':
      if (!(IMAGE_WIDTHS as readonly string[]).includes(value)) return null
      return rewriteImageWidth(source, startOffset, endOffset, value)
    case 'insertFigureCaption':
      return insertFigureCaptionPlan(request)
    default:
      break
  }

  if (kind === 'setFontFamily') {
    if (!isPlausibleFontFamilyName(value)) return null
  } else if (
    !(kind in SYNTAX_VALUE_ALLOWLISTS) ||
    !(SYNTAX_VALUE_ALLOWLISTS[kind as Exclude<TypeStorySyntaxCommand, 'setFontFamily'>] as readonly string[]).includes(value)
  ) {
    return null
  }

  switch (kind) {
    case 'setFontFamily':
      return wrapWithFunction(request, `#text(font: "${escapeTypstString(value)}")`)
    case 'setFontSize':
      return wrapWithFunction(request, `#text(size: ${value})`)
    case 'setFontWeight':
      return wrapWithFunction(request, `#text(weight: "${escapeTypstString(value)}")`)
    case 'setTextAlign':
      if (value === 'justify') {
        return upsertParagraphSetting(source, startOffset, 'justify', 'true')
      }
      return wrapWithFunction(request, `#align(${value})`)
    case 'setParagraphLineSpacing':
      return upsertParagraphSetting(source, startOffset, 'leading', value)
    case 'setParagraphSpacing':
      return upsertParagraphSetting(source, startOffset, 'spacing', value)
    default:
      return null
  }
}

export interface EnclosingCall {
  name: string
  args: string
  callStart: number
  contentStart: number
  contentEnd: number
}

export interface EnclosingArgsCall {
  name: string
  args: string
  callStart: number
  argsStart: number
  argsEnd: number
}

/**
 * 定位包含 offset 的 `#name(...)` 调用（只看参数括号，不看后续内容块）。
 * 用于 `#table(...)` / `#image(...)` / `#figure(...)` / `#outline()` 的反查。
 */
export function findEnclosingArgsCall(
  source: string,
  startOffset: number,
  names: readonly string[],
  endOffset: number = startOffset
): EnclosingArgsCall | null {
  const allowed = new Set(names)
  const pattern = /#([a-zA-Z_]+)\(/g
  let best: EnclosingArgsCall | null = null
  let match: RegExpExecArray | null
  while ((match = pattern.exec(source)) !== null) {
    if (!allowed.has(match[1])) continue
    const argsStart = match.index + match[0].length
    let pos = argsStart
    let depth = 1
    while (pos < source.length && depth > 0) {
      const ch = source[pos]
      if (ch === '\\') { pos += 2; continue }
      if (ch === '"') {
        pos += 1
        while (pos < source.length && source[pos] !== '"') {
          if (source[pos] === '\\') pos += 1
          pos += 1
        }
        pos += 1
        continue
      }
      if (ch === '(') depth += 1
      else if (ch === ')') depth -= 1
      pos += 1
    }
    if (depth !== 0) continue
    const argsEnd = pos - 1
    if (argsEnd < startOffset || match.index > endOffset) continue
    const span = argsEnd - match.index
    if (!best || span < best.argsEnd - best.callStart) {
      best = {
        name: match[1],
        args: source.slice(argsStart, argsEnd),
        callStart: match.index,
        argsStart,
        argsEnd
      }
    }
  }
  return best
}

/**
 * 从 offset 向前做括号深度扫描，定位包含该偏移的 `#name(args)[content]`。
 * 这是语法读取，不是模型解析；用于把 Typst 源码反查成按钮态。
 */
export function findEnclosingContentCall(
  source: string,
  startOffset: number,
  names: readonly string[],
  endOffset: number = startOffset
): EnclosingCall | null {
  const allowed = new Set(names)
  const pattern = /#([a-zA-Z_]+)(?=\(|\[)/g
  let innermost: EnclosingCall | null = null
  let match: RegExpExecArray | null
  while ((match = pattern.exec(source)) !== null) {
    if (!allowed.has(match[1])) continue
    const argsStart = pattern.lastIndex
    let pos = argsStart
    let argsText = ''
    if (source[pos] === '(') {
      pos += 1
      let depth = 1
      while (pos < source.length && depth > 0) {
        if (source[pos] === '\\') { pos += 2; continue }
        if (source[pos] === '"') {
          pos += 1
          while (pos < source.length && source[pos] !== '"') {
            if (source[pos] === '\\') pos += 1
            pos += 1
          }
          pos += 1
          continue
        }
        if (source[pos] === '(') depth += 1
        else if (source[pos] === ')') depth -= 1
        pos += 1
      }
      if (depth !== 0 || source[pos] !== '[') continue
      argsText = source.slice(argsStart + 1, pos - 1)
    }
    const contentStart = pos + 1
    let close = contentStart
    let contentDepth = 1
    while (close < source.length && contentDepth > 0) {
      if (source[close] === '\\') { close += 2; continue }
      if (source[close] === '[') contentDepth += 1
      else if (source[close] === ']') contentDepth -= 1
      close += 1
    }
    if (contentDepth !== 0) continue
    const contentEnd = close - 1
    if (contentEnd < startOffset || contentStart > endOffset) continue
    const span = contentEnd - contentStart
    const bestSpan = innermost ? innermost.contentEnd - innermost.contentStart : Infinity
    if (span < bestSpan) {
      innermost = {
        name: match[1],
        args: argsText,
        callStart: match.index,
        contentStart,
        contentEnd
      }
    }
  }
  return innermost
}

export function parseArgs(args: string): Record<string, string> {
  const result: Record<string, string> = {}
  const pattern = /([a-zA-Z_]+)\s*:\s*(rgb\("#[0-9a-fA-F]{6}"\)|"([^"]*)"|([^,\s)]+))/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(args)) !== null) {
    result[match[1]] = match[3] ?? match[2] ?? ''
  }
  return result
}

export function findLastSetRule(source: string, offset: number, name: 'par' | 'text' | 'page' | 'document'): Record<string, string> {
  const prefix = source.slice(0, Math.min(offset, source.length))
  const pattern = /#set\s+(par|text|page|document)\s*\(([^)\n]*)\)/g
  let last: Record<string, string> = {}
  let match: RegExpExecArray | null
  while ((match = pattern.exec(prefix)) !== null) {
    if (match[1] === name) last = parseArgs(match[2])
  }
  return last
}

function isPairedMarkupActive(source: string, startOffset: number, endOffset: number, marker: string): boolean {
  let open = Math.max(0, startOffset - 1)
  while (open >= 0 && source[open] !== '\n') {
    if (source[open] === '\\') { open -= 2; continue }
    if (source[open] === marker && source[open - 1] !== marker && source[open + 1] !== marker) break
    open -= 1
  }
  if (open < 0 || source[open] === '\n' || source[open - 1] === '\\') return false
  let close = open + 1
  while (close < source.length && source[close] !== '\n') {
    if (source[close] === '\\') { close += 2; continue }
    if (source[close] === marker && source[close - 1] !== marker && source[close + 1] !== marker) {
      return close >= startOffset && open <= endOffset
    }
    close += 1
  }
  return false
}

function lineContext(source: string, offset: number): string {
  const start = paragraphStartOffset(source, offset)
  const endIndex = source.indexOf('\n', offset)
  const end = endIndex === -1 ? source.length : endIndex
  return source.slice(start, end)
}

/** 同一段落内未转义 `$` 的奇偶决定是否处于公式内；`$ ` 开头视为块级公式。 */
function mathDelimiterState(
  source: string,
  startOffset: number,
  endOffset: number
): 'none' | 'inline' | 'block' {
  const start = paragraphStartOffset(source, startOffset)
  const limit = Math.min(startOffset, source.length)
  let count = 0
  let lastOpen = -1
  for (let index = start; index < limit; index += 1) {
    if (source[index] === '\\') { index += 1; continue }
    if (source[index] === '$') {
      count += 1
      lastOpen = index
    }
  }
  if (count % 2 === 1 && lastOpen >= 0) {
    return /\s/.test(source[lastOpen + 1] ?? '') ? 'block' : 'inline'
  }
  // 选区覆盖整块公式（插入后底座把选区扩展为整段替换结果）或横跨公式时，
  // 以选区内首个未转义 `$` 作为开启符判断行内 / 块级。
  const selectionEnd = Math.min(Math.max(endOffset, startOffset), source.length - 1)
  for (let index = startOffset; index <= selectionEnd; index += 1) {
    if (source[index] === '\\') { index += 1; continue }
    if (source[index] === '$') {
      return /\s/.test(source[index + 1] ?? '') ? 'block' : 'inline'
    }
  }
  return 'none'
}

function tokenSpans(source: string, pattern: RegExp, startOffset: number, endOffset: number): boolean {
  pattern.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(source)) !== null) {
    const tokenStart = match.index
    const tokenEnd = tokenStart + match[0].length
    if (tokenEnd >= startOffset && tokenStart <= endOffset) return true
  }
  return false
}

function readImageWidth(args: string): string {
  const match = /width\s*:\s*([^,)\n]+)/.exec(args)
  return match ? match[1].trim() : ''
}

function readFigureCaption(args: string): string {
  const match = /caption\s*:\s*\[([^\]]*)\]/.exec(args)
  return match ? match[1] : ''
}

function readTableColumnsKind(args: string): string {
  const match = /columns\s*:\s*(\d+|\([^)]*\))/.exec(args)
  if (!match) return ''
  const expr = match[1].trim()
  if (/^\d+$/.test(expr)) return 'equal'
  const tracks = splitTopLevelTracks(expr.slice(1, -1))
  return trackKindOf(tracks) || 'custom'
}

function emptyState(revision: number): TypeStoryRibbonState {
  return {
    activeCommands: [], fontFamily: '', fontSize: '', fontWeight: '', textColor: '',
    alignment: 'left', lineSpacing: '', paragraphSpacing: '', heading: 0,
    listKind: 'none', hasSelection: false, revision,
    selectionStart: 0, selectionEnd: 0, snippet: '',
    imageWidth: '', tableColumns: '', figureCaption: '',
    pageMargin: '', pageLayout: '', documentTitle: ''
  }
}

const REFERENCES_PATTERN = /@[A-Za-z][A-Za-z0-9_:-]*/g
const LABEL_PATTERN = /<[A-Za-z][A-Za-z0-9_:-]*>/g

export function inspectTypstTextContext({
  source,
  startOffset,
  endOffset,
  revision
}: {
  source: string
  startOffset: number
  endOffset: number
  revision: number
}): TypeStoryRibbonState {
  if (!isValidOffsets(source, startOffset, endOffset)) {
    return emptyState(revision)
  }

  const active = new Set<string>()
  const setText = findLastSetRule(source, startOffset, 'text')
  const setPar = findLastSetRule(source, startOffset, 'par')
  const setPage = findLastSetRule(source, startOffset, 'page')
  const setDocument = findLastSetRule(source, startOffset, 'document')
  const textCall = findEnclosingContentCall(
    source, startOffset,
    ['text', 'strong', 'emph', 'raw', 'highlight', 'underline', 'strike', 'super', 'sub'],
    endOffset
  )
  // 若选区跨多个嵌套调用，分别反查最内层与外层（例如 #text(fill:..)[#strong[..]]）。
  const outerTextCall = textCall
    ? findEnclosingContentCall(source, textCall.callStart, ['text'], textCall.callStart)
    : null
  const alignCall = findEnclosingContentCall(source, startOffset, ['align'], endOffset)

  let fontFamily = setText.font ?? ''
  let fontSize = setText.size ?? ''
  let fontWeight = setText.weight ?? ''
  let textColor = setText.fill ?? ''
  let lineSpacing = setPar.leading ?? ''
  let paragraphSpacing = setPar.spacing ?? ''
  let alignment: TypeStoryRibbonState['alignment'] =
    setPar.justify === 'true' ? 'justify' : 'left'

  const callToCommand: Record<string, string> = {
    strong: 'toggleStrong',
    emph: 'toggleEmphasis',
    raw: 'toggleRaw',
    highlight: 'toggleHighlight',
    underline: 'toggleUnderline',
    strike: 'toggleStrikethrough',
    super: 'toggleSuperscript',
    sub: 'toggleSubscript'
  }
  for (const call of [outerTextCall, textCall]) {
    if (!call) continue
    const args = parseArgs(call.args)
    if (args.font) fontFamily = args.font
    if (args.size) fontSize = args.size
    if (args.weight) fontWeight = args.weight
    if (args.fill) {
      const hex = /^rgb\("#([0-9a-fA-F]{6})"\)$/.exec(args.fill)
      textColor = hex ? `#${hex[1].toLowerCase()}` : ''
    }
    if (args.highlight) active.add('toggleHighlight')
    const callCommand = callToCommand[call.name]
    if (callCommand) active.add(callCommand)
  }
  if (alignCall) {
    const arg = alignCall.args.trim()
    if (TEXT_ALIGNMENTS.includes(arg as (typeof TEXT_ALIGNMENTS)[number])) {
      alignment = arg as TypeStoryRibbonState['alignment']
    }
  }
  if (isPairedMarkupActive(source, startOffset, endOffset, '*')) active.add('toggleStrong')
  if (isPairedMarkupActive(source, startOffset, endOffset, '_')) active.add('toggleEmphasis')
  if (isPairedMarkupActive(source, startOffset, endOffset, '`')) active.add('toggleRaw')

  if (fontFamily) active.add(`setFontFamily:${fontFamily}`)
  if (fontSize) active.add(`setFontSize:${fontSize}`)
  if (fontWeight) active.add(`setFontWeight:${fontWeight}`)
  if (textColor) active.add(`setTextColor:${textColor}`)
  active.add(`setTextAlign:${alignment}`)
  if (lineSpacing) active.add(`setParagraphLineSpacing:${lineSpacing}`)
  if (paragraphSpacing) active.add(`setParagraphSpacing:${paragraphSpacing}`)

  // ---- 结构化元素反查（v0.1.2 阶段二）----
  const tableCall = findEnclosingArgsCall(source, startOffset, ['table'], endOffset)
  const imageCall = findEnclosingArgsCall(source, startOffset, ['image'], endOffset)
  const figureCall = findEnclosingArgsCall(source, startOffset, ['figure'], endOffset)
  const outlineCall = findEnclosingArgsCall(source, startOffset, ['outline'], endOffset)
  const footnoteCall = findEnclosingContentCall(source, startOffset, ['footnote'], endOffset)
  const linkCall = findEnclosingContentCall(source, startOffset, ['link'], endOffset)
  const imageWidth = imageCall ? readImageWidth(imageCall.args) : ''
  const tableColumns = tableCall ? readTableColumnsKind(tableCall.args) : ''
  const figureCaption = figureCall ? readFigureCaption(figureCall.args) : ''
  const mathState = mathDelimiterState(source, startOffset, endOffset)

  if (tableCall) {
    active.add('insertTable')
    active.add(`setTableColumns:${tableColumns || 'custom'}`)
  }
  if (imageCall) {
    active.add('insertImage')
    active.add(`setImageWidth:${imageWidth || 'auto'}`)
  }
  if (figureCall) active.add('insertFigureCaption')
  if (setPage.margin) active.add('setPageMargin')
  if (setPage.paper) active.add('setPageLayout')
  if (setDocument.title) active.add('setDocumentTitle')
  if (/#include\s+"/.test(source)) active.add('insertInclude')
  if (outlineCall) active.add('insertToc')
  if (footnoteCall) active.add('insertFootnote')
  if (linkCall) active.add('insertLink')
  if (mathState !== 'none') {
    active.add('insertMath')
    active.add(`insertMath:${mathState}`)
  }
  if (tokenSpans(source, REFERENCES_PATTERN, startOffset, endOffset)) active.add('insertReference')
  if (tokenSpans(source, LABEL_PATTERN, startOffset, endOffset)) active.add('insertLabel')

  const line = lineContext(source, startOffset)
  const headingMatch = /^\s*(={1,6})\s/.exec(line)
  const heading = headingMatch ? headingMatch[1].length : 0
  if (heading > 0) active.add(`setHeading${heading}`)
  else active.add('setParagraph')

  let listKind: TypeStoryRibbonState['listKind'] = 'none'
  if (/^\s*(?:[-*+]|--)\s/.test(line)) { listKind = 'bullet'; active.add('setBulletList') }
  else if (/^\s*\d+\.\s/.test(line)) { listKind = 'numbered'; active.add('setNumberedList') }
  else if (/^\s*\/\s/.test(line)) { listKind = 'term'; active.add('setTermList') }

  return {
    activeCommands: [...active],
    fontFamily,
    fontSize,
    fontWeight,
    textColor,
    alignment,
    lineSpacing,
    paragraphSpacing,
    heading,
    listKind,
    hasSelection: endOffset > startOffset,
    revision,
    selectionStart: startOffset,
    selectionEnd: endOffset,
    snippet: source.slice(Math.max(0, startOffset - 40), Math.min(source.length, endOffset + 40)),
    imageWidth,
    tableColumns,
    figureCaption,
    pageMargin: setPage.margin ?? '',
    pageLayout: setPage.width === '297pt' && setPage.height === '210pt'
      ? 'a4-landscape'
      : (setPage.paper ?? ''),
    documentTitle: setDocument.title ?? ''
  }
}
