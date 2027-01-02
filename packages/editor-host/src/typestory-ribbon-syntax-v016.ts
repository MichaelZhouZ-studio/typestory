/**
 * TypeStory 自有代码（BSL 1.1，见仓库根 LICENSE）。
 *
 * v0.1.6 步骤 3 的纯函数 Typst 语法变换与源码反查：
 * 分隔符（分栏符）/ 空白页 / 页码 / 分栏 / 字号步进 / 段落缩进与段前段后 / 交叉引用。
 *
 * 边界：输入只有「Typst 源码 + 选区偏移 + 命令」，输出只有 SourceCommandPlan 或按钮态；
 * 不保存第二份富文本模型、不接触 CSS 排版引擎、不改 Tylina 编译通路。
 * 分页符复用底座 `createInsertMenuEdit('page-break')`，本模块不写第二套等价变换。
 */
import type { SourceCommandPlan } from '@tylina/document-intelligence'
import {
  BREAK_KINDS,
  FONT_SIZES,
  FONT_SIZE_STEPS,
  PAGE_COLUMNS,
  PAGE_NUMBERINGS,
  isPlausibleLabelId,
  isPlausibleTypstLength,
  type TypeStoryV016Command
} from './typestory-ribbon'
import {
  clampShift,
  findEnclosingArgsCall,
  findEnclosingContentCall,
  findLastSetRule,
  paragraphStartOffset,
  upsertPreambleSetting
} from './typestory-ribbon-syntax'

export interface V016SyntaxRequest {
  source: string
  startOffset: number
  endOffset: number
  kind: TypeStoryV016Command
  value: string
}

/** 页码字面量：`none` 表示取消页码，其余是 Typst numbering 字符串。 */
const PAGE_NUMBERING_LITERALS: Readonly<Record<string, string>> = {
  '1': '"1"',
  i: '"i"',
  I: '"I"',
  a: '"a"',
  A: '"A"',
  none: 'none'
}

const BREAK_BLOCKS: Readonly<Record<string, string>> = {
  page: '#pagebreak()',
  column: '#colbreak()'
}

type MetricKey = 'indentLeft' | 'indentRight' | 'spaceBefore' | 'spaceAfter'

/** 命令名 → 段落度量键（去掉 `set` 前缀并首字母小写）。 */
function metricKeyOf(kind: string): MetricKey {
  if (kind === 'setIndentLeft') return 'indentLeft'
  if (kind === 'setIndentRight') return 'indentRight'
  if (kind === 'setSpaceBefore') return 'spaceBefore'
  return 'spaceAfter'
}

function metricArg(key: MetricKey): { group: 'inset' | 'plain'; name: string } {
  if (key === 'indentLeft') return { group: 'inset', name: 'left' }
  if (key === 'indentRight') return { group: 'inset', name: 'right' }
  if (key === 'spaceBefore') return { group: 'plain', name: 'above' }
  return { group: 'plain', name: 'below' }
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

/** 块级插入到指定偏移：不删除选区内容，只在其后另起一行插入。 */
function insertBlockAt(source: string, atOffset: number, block: string): SourceCommandPlan {
  const prefix = atOffset > 0 && source[atOffset - 1] !== '\n' ? '\n' : ''
  const suffix = atOffset < source.length && source[atOffset] !== '\n' ? '\n' : ''
  const replacement = `${prefix}${block}${suffix}`
  return {
    edits: [{ startOffset: atOffset, endOffset: atOffset, replacement }],
    selectionStartOffset: atOffset + replacement.length,
    selectionEndOffset: atOffset + replacement.length
  }
}

/** 读取当前生效字号：前导 `#set text(size:)` 优先被最近的 `#text(size:)` 覆盖。 */
function readEffectiveFontSize(source: string, startOffset: number, endOffset: number): string {
  let size = findLastSetRule(source, startOffset, 'text').size ?? ''
  const call = findEnclosingContentCall(source, startOffset, ['text'], endOffset)
  if (call) {
    const match = /\bsize\s*:\s*([^,)\n]+)/.exec(call.args)
    if (match) size = match[1].trim()
  }
  return size
}

export type FontSizeStepResult = { size: string } | { error: string }

/** 字号步进：未显式设置字号时以 12pt 为基准；到达边界时返回中文原因且不写补丁。 */
export function resolveFontSizeStep(
  source: string,
  startOffset: number,
  endOffset: number,
  direction: string
): FontSizeStepResult {
  const sizes = FONT_SIZES as readonly string[]
  const current = readEffectiveFontSize(source, startOffset, endOffset)
  const index = sizes.indexOf(current)
  if (index === -1) {
    const base = sizes.indexOf('12pt')
    const next = direction === 'grow' ? base + 1 : base - 1
    return { size: sizes[Math.min(Math.max(next, 0), sizes.length - 1)] }
  }
  if (direction === 'grow') {
    if (index >= sizes.length - 1) return { error: `已达最大字号 ${sizes[sizes.length - 1]}，未修改文档` }
    return { size: sizes[index + 1] }
  }
  if (index <= 0) return { error: `已达最小字号 ${sizes[0]}，未修改文档` }
  return { size: sizes[index - 1] }
}

/** 就地合并 `#block(...)` 参数：plain 键直接替换 / 追加，inset 键合并进元组。 */
function upsertBlockArgs(args: string, key: MetricKey, value: string): string {
  const { group, name } = metricArg(key)
  if (group === 'plain') {
    const pattern = new RegExp(`(\\b${name}\\s*:\\s*)([^,)\\n]+)`)
    if (pattern.test(args)) return args.replace(pattern, (_match, prefix: string) => `${prefix}${value}`)
    const trimmed = args.trim()
    return trimmed.length === 0 ? `${name}: ${value}` : `${trimmed}, ${name}: ${value}`
  }
  const insetMatch = /\binset\s*:\s*\(([^)]*)\)/.exec(args)
  if (insetMatch) {
    const pairs = insetMatch[1]
      .split(',')
      .map((pair) => pair.trim())
      .filter(Boolean)
      .filter((pair) => !new RegExp(`^${name}\\s*:`).test(pair))
    pairs.push(`${name}: ${value}`)
    return args.replace(insetMatch[0], () => `inset: (${pairs.join(', ')})`)
  }
  const trimmed = args.trim()
  return trimmed.length === 0 ? `inset: (${name}: ${value})` : `${trimmed}, inset: (${name}: ${value})`
}

/** 段落度量：已在 `#block(...)` 内就合并参数，否则把整段包进新的 `#block(...)`。 */
function upsertParagraphMetric(
  source: string,
  startOffset: number,
  endOffset: number,
  key: MetricKey,
  value: string
): SourceCommandPlan {
  const content = findEnclosingContentCall(source, startOffset, ['block'], endOffset)
  if (content) {
    const argsCall = findEnclosingArgsCall(source, content.callStart, ['block'], content.callStart)
    if (argsCall) {
      const next = upsertBlockArgs(argsCall.args, key, value)
      const delta = next.length - argsCall.args.length
      return {
        edits: [{ startOffset: argsCall.argsStart, endOffset: argsCall.argsEnd, replacement: next }],
        selectionStartOffset: clampShift(startOffset, argsCall.argsStart, argsCall.argsEnd, delta),
        selectionEndOffset: clampShift(endOffset, argsCall.argsStart, argsCall.argsEnd, delta)
      }
    }
  }
  const lineStart = paragraphStartOffset(source, startOffset)
  const endIndex = source.indexOf('\n', Math.max(endOffset, startOffset))
  const lineEnd = endIndex === -1 ? source.length : endIndex
  const inner = source.slice(lineStart, lineEnd)
  const { group, name } = metricArg(key)
  const arg = group === 'inset' ? `inset: (${name}: ${value})` : `${name}: ${value}`
  const open = `#block(${arg})[\n`
  return {
    edits: [{ startOffset: lineStart, endOffset: lineEnd, replacement: `${open}${inner}\n]` }],
    selectionStartOffset: lineStart + open.length + (startOffset - lineStart),
    selectionEndOffset: lineStart + open.length + (endOffset - lineStart)
  }
}

/**
 * 纯函数：(Typst 源码, 选区, 命令) → SourceCommandPlan。
 * 返回 null 表示取值不合法或偏移越界；不产生任何副作用。
 */
export function prepareV016SyntaxCommand(request: V016SyntaxRequest): SourceCommandPlan | null {
  const { source, startOffset, endOffset, kind, value } = request
  if (!isValidOffsets(source, startOffset, endOffset)) return null

  switch (kind) {
    case 'insertBreak': {
      if (!(BREAK_KINDS as readonly string[]).includes(value)) return null
      return insertBlockAt(source, endOffset, BREAK_BLOCKS[value])
    }
    case 'insertBlankPage': {
      // 两个非 weak 的 #pagebreak() 之间即一页完整空白页。
      return insertBlockAt(source, endOffset, '#pagebreak()\n#pagebreak()')
    }
    case 'setPageNumbering': {
      if (!(PAGE_NUMBERINGS as readonly string[]).includes(value)) return null
      return upsertPreambleSetting(source, 'page', 'numbering', PAGE_NUMBERING_LITERALS[value])
    }
    case 'setPageColumns': {
      if (!(PAGE_COLUMNS as readonly string[]).includes(value)) return null
      return upsertPreambleSetting(source, 'page', 'columns', value)
    }
    case 'stepFontSize': {
      if (!(FONT_SIZE_STEPS as readonly string[]).includes(value)) return null
      if (endOffset <= startOffset) return null
      const step = resolveFontSizeStep(source, startOffset, endOffset, value)
      if ('error' in step) return null
      const inner = source.slice(startOffset, endOffset)
      const prefix = `#text(size: ${step.size})[`
      return {
        edits: [{ startOffset, endOffset, replacement: `${prefix}${inner}]` }],
        selectionStartOffset: startOffset + prefix.length,
        selectionEndOffset: startOffset + prefix.length + inner.length
      }
    }
    case 'setIndentLeft':
    case 'setIndentRight':
    case 'setSpaceBefore':
    case 'setSpaceAfter': {
      if (!isPlausibleTypstLength(value)) return null
      return upsertParagraphMetric(source, startOffset, endOffset, metricKeyOf(kind), value.trim())
    }
    case 'insertCrossReference': {
      if (!isPlausibleLabelId(value)) return null
      const text = `@${value.trim()}`
      // 插入到选区之后，不删除已选内容（与分页 / 分隔符同一非破坏形状）。
      return {
        edits: [{ startOffset: endOffset, endOffset, replacement: text }],
        selectionStartOffset: endOffset + text.length,
        selectionEndOffset: endOffset + text.length
      }
    }
    default:
      return null
  }
}

export interface V016Context {
  pageNumbering: string
  pageColumns: string
  indentLeft: string
  indentRight: string
  spaceBefore: string
  spaceAfter: string
  documentLabels: string[]
  /** 步骤 3 命令的按钮态：与既有 activeCommands 同构，供外壳 aria-pressed / 下拉回显。 */
  activeCommands: string[]
}

/**
 * 记号是否被选区覆盖，或光标紧跟在记号之后（中间只允许空白、且不超过 2 个字符）。
 * 插入类命令把光标留在记号之后，反查必须能据此回显按钮态。
 */
function tokenSpans(source: string, pattern: RegExp, startOffset: number, endOffset: number): string {
  pattern.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(source)) !== null) {
    const tokenStart = match.index
    const tokenEnd = tokenStart + match[0].length
    if (tokenEnd >= startOffset && tokenStart <= endOffset) return match[0]
    if (tokenEnd <= startOffset && startOffset - tokenEnd <= 2 && /^\s*$/.test(source.slice(tokenEnd, startOffset))) {
      return match[0]
    }
  }
  return ''
}

/** 源码反查：把 Typst 源码读成按钮态，不维护第二份文档模型。 */
export function inspectV016Context(
  source: string,
  startOffset: number,
  endOffset: number
): V016Context {
  const setPage = findLastSetRule(source, startOffset, 'page')
  let indentLeft = ''
  let indentRight = ''
  let spaceBefore = ''
  let spaceAfter = ''
  if (isValidOffsets(source, startOffset, endOffset)) {
    const block = findEnclosingContentCall(source, startOffset, ['block'], endOffset)
    if (block) {
      const above = /\babove\s*:\s*([^,)\n]+)/.exec(block.args)
      if (above) spaceBefore = above[1].trim()
      const below = /\bbelow\s*:\s*([^,)\n]+)/.exec(block.args)
      if (below) spaceAfter = below[1].trim()
      const inset = /\binset\s*:\s*\(([^)]*)\)/.exec(block.args)
      if (inset) {
        const left = /\bleft\s*:\s*([^,\n)]+)/.exec(inset[1])
        if (left) indentLeft = left[1].trim()
        const right = /\bright\s*:\s*([^,\n)]+)/.exec(inset[1])
        if (right) indentRight = right[1].trim()
      }
    }
  }
  const documentLabels = [
    ...new Set([...source.matchAll(/<([A-Za-z][A-Za-z0-9_:-]*)>/g)].map((match) => match[1]))
  ]
  const activeCommands: string[] = []
  if (setPage.numbering) activeCommands.push(`setPageNumbering:${setPage.numbering}`)
  if (setPage.columns) activeCommands.push(`setPageColumns:${setPage.columns}`)
  if (indentLeft) activeCommands.push(`setIndentLeft:${indentLeft}`)
  if (indentRight) activeCommands.push(`setIndentRight:${indentRight}`)
  if (spaceBefore) activeCommands.push(`setSpaceBefore:${spaceBefore}`)
  if (spaceAfter) activeCommands.push(`setSpaceAfter:${spaceAfter}`)
  if (isValidOffsets(source, startOffset, endOffset)) {
    const pageBreak = tokenSpans(source, /#pagebreak\(\)/g, startOffset, endOffset)
    const columnBreak = tokenSpans(source, /#colbreak\(\)/g, startOffset, endOffset)
    if (columnBreak) activeCommands.push('insertBreak:column')
    else if (pageBreak) activeCommands.push('insertBreak:page')
    if (/#pagebreak\(\)\s*#pagebreak\(\)/.test(source)) activeCommands.push('insertBlankPage')
    const reference = tokenSpans(source, /@[A-Za-z][A-Za-z0-9_:-]*/g, startOffset, endOffset)
    if (reference) activeCommands.push(`insertCrossReference:${reference.slice(1)}`)
  }
  return {
    pageNumbering: setPage.numbering ?? '',
    pageColumns: setPage.columns ?? '',
    indentLeft,
    indentRight,
    spaceBefore,
    spaceAfter,
    documentLabels,
    activeCommands
  }
}
