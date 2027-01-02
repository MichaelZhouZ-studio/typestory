/**
 * TypeStory 自有代码（BSL 1.1，见仓库根 LICENSE）。
 *
 * 开始选项卡能力面命令契约（v0.1.1 阶段二）。
 * 所有按钮只发出「命令 + 取值」，由编辑面在 Typst 唯一真源上执行纯函数语法变换，
 * 经既有 SourceCommandPlan 校验与应用通路完成增量重编译；外壳不持有文档模型。
 */
import type { SourceCommandKind } from '@tylina/document-intelligence'

export const TYPESTORY_RIBBON_CHANNELS = {
  execute: 'typestory:ribbon:execute',
  apply: 'typestory:ribbon:apply',
  state: 'typestory:ribbon:state'
} as const

/** 直接复用 Tylina AST 命令（Tinymist sidecar 已实现）。 */
export const TYPESTORY_AST_COMMANDS = [
  'toggleStrong',
  'toggleEmphasis',
  'toggleUnderline',
  'toggleStrikethrough',
  'toggleRaw',
  'toggleHighlight',
  'toggleSuperscript',
  'toggleSubscript',
  'setTextColor',
  'setParagraph',
  'setHeading1',
  'setHeading2',
  'setHeading3',
  'setHeading4',
  'setHeading5',
  'setHeading6',
  'setBulletList',
  'setNumberedList',
  'setTermList',
  'indentList',
  'outdentList',
  'indentLines',
  'outdentLines'
] as const satisfies readonly SourceCommandKind[]

export type TypeStoryAstCommand = (typeof TYPESTORY_AST_COMMANDS)[number]

/** TypeStory 纯函数语法变换（不依赖第二模型，直接构造 Typst 语法补丁）。 */
export const TYPESTORY_SYNTAX_COMMANDS = [
  'setFontFamily',
  'setFontSize',
  'setFontWeight',
  'setTextAlign',
  'setParagraphLineSpacing',
  'setParagraphSpacing'
] as const

export type TypeStorySyntaxCommand = (typeof TYPESTORY_SYNTAX_COMMANDS)[number]

/**
 * 结构化元素能力（v0.1.2 阶段二）。
 * 有值命令由 TypeStory 纯函数语法变换生成补丁（typestory-ribbon-syntax.ts）；
 * 无值命令与 insertMath 复用底座 `createInsertMenuEdit`（insert-menu.ts）同一变换，
 * 统一经 use-typestory-ribbon.ts 的唯一语法补丁通路落到源码。
 */
export const TYPESTORY_STRUCTURED_VALUE_COMMANDS = [
  'insertTable',
  'setTableColumns',
  'insertImage',
  'setImageWidth',
  'insertFigureCaption',
  'insertMath'
] as const
export const TYPESTORY_STRUCTURED_VALUELESS_COMMANDS = [
  'insertLink',
  'insertFootnote',
  'insertReference',
  'insertLabel',
  'insertToc'
] as const
export const TYPESTORY_STRUCTURED_COMMANDS = [
  ...TYPESTORY_STRUCTURED_VALUE_COMMANDS,
  ...TYPESTORY_STRUCTURED_VALUELESS_COMMANDS
] as const
export type TypeStoryStructuredCommand = (typeof TYPESTORY_STRUCTURED_COMMANDS)[number]
export type TypeStoryStructuredValueCommand = (typeof TYPESTORY_STRUCTURED_VALUE_COMMANDS)[number]

export const TABLE_COLUMN_TRACKS = ['equal', 'first-wide', 'last-wide'] as const
export const IMAGE_WIDTHS = ['25%', '50%', '75%', '100%'] as const
export const MATH_MODES = ['inline', 'block'] as const
/** 由编辑面按当前上下文分派的缩进命令（列表内走 AST 列表缩进，正文走行缩进）。 */
export const TYPESTORY_DISPATCH_COMMANDS = [
  'increaseIndent',
  'decreaseIndent',
  'copySelection',
  'cutSelection',
  'pasteClipboard',
  'openExportTool'
] as const
export type TypeStoryDispatchCommand = (typeof TYPESTORY_DISPATCH_COMMANDS)[number]

/** 页面级纯函数语法命令（v0.1.3 阶段二，全部落 `#set page/document` 与 `#include`）。 */
export const TYPESTORY_PAGE_COMMANDS = [
  'setPageMargin',
  'setPageLayout',
  'setDocumentTitle',
  'insertInclude'
] as const
export type TypeStoryPageCommand = (typeof TYPESTORY_PAGE_COMMANDS)[number]

/**
 * 视图呈现命令（v0.1.5 阶段一）：「视图 → 显示 → 导航窗格」开关与大纲 / 页面缩略图切换。
 * 只改呈现状态（导航窗格可见性与视图偏好），不改动 Typst 源码，也不产生语法补丁。
 */
export const TYPESTORY_VIEW_COMMANDS = ['toggleNavigationPane', 'setNavigationPaneView'] as const
export type TypeStoryViewCommand = (typeof TYPESTORY_VIEW_COMMANDS)[number]
export const NAVIGATION_PANE_VIEWS = ['outline', 'thumbnails'] as const
export type TypeStoryNavigationPaneView = (typeof NAVIGATION_PANE_VIEWS)[number]

export type TypeStoryRibbonCommandKind =
  | TypeStoryAstCommand
  | TypeStorySyntaxCommand
  | TypeStoryDispatchCommand
  | TypeStoryStructuredCommand
  | TypeStoryPageCommand
  | TypeStoryViewCommand

export interface TypeStoryRibbonCommand {
  kind: TypeStoryRibbonCommandKind
  value?: string
}

export interface TypeStoryRibbonState {
  activeCommands: string[]
  fontFamily: string
  fontSize: string
  fontWeight: string
  textColor: string
  alignment: 'left' | 'center' | 'right' | 'justify'
  lineSpacing: string
  paragraphSpacing: string
  heading: number
  listKind: 'none' | 'bullet' | 'numbered' | 'term'
  hasSelection: boolean
  revision: number
  selectionStart: number
  selectionEnd: number
  snippet: string
  /** 当前会话扫描到的本机字体，并与编译器 FontBook 精确对齐；空数组不表示可回退静态表。 */
  fontFamilies?: string[]
  /** 字体服务状态；不可用时 UI 必须显示中文提示，不得展示静态兜底列表。 */
  fontServiceStatus?: 'ready' | 'unavailable'
  /** 最近一次字体命令的中文提示（例如字体不在当前机器与 FontBook 的交集中）。 */
  fontNotice?: string
  /** 当前会话扫描的字体文件数 / 可读目录数，仅作诊断。 */
  fontScanFiles?: number
  fontScanDirectories?: number
  /** 光标位于 `#image(...)` 参数内时的宽度参数（从源码反查）；不在图片内为空串。 */
  imageWidth: string
  /** 光标位于 `#table(...)` 内时的列宽分布（equal / first-wide / last-wide / custom）。 */
  tableColumns: string
  /** 光标位于 `#figure(...)` 内时的题注文本（从源码反查）。 */
  figureCaption: string
  /** 前导区 `#set page(margin: ...)`（v0.1.3 页面级源码反查）。 */
  pageMargin: string
  /** 前导区 `#set page(paper: ...)`。 */
  pageLayout: string
  /** 前导区 `#set document(title: ...)`。 */
  documentTitle: string
  /** 导航窗格是否展开（v0.1.5 阶段一，视图 → 显示 → 导航窗格）。 */
  navigationPaneVisible?: boolean
  /** 导航窗格当前视图：大纲 outline / 页面缩略图 thumbnails。 */
  navigationPaneView?: 'outline' | 'thumbnails'
  /** 撤销栈显式化（v0.1.5 阶段二）：当前文档可撤销 / 可重做（Monaco undo-redo service 反查）。 */
  canUndo?: boolean
  canRedo?: boolean
}

export interface TypeStoryRibbonApi {
  execute(command: TypeStoryRibbonCommand): void
  onApply(handler: (command: TypeStoryRibbonCommand) => void): () => void
  publishState(state: TypeStoryRibbonState): void
  onState(handler: (state: TypeStoryRibbonState) => void): () => void
}

export const FONT_SIZES = [
  '10pt', '11pt', '12pt', '14pt', '16pt', '18pt', '20pt', '24pt', '28pt', '36pt'
] as const

export const FONT_WEIGHTS = ['regular', 'medium', 'bold'] as const
export const TEXT_COLORS = [
  '#24292f', '#cf222e', '#0969da', '#1a7f37', '#8250df', '#bc4c00'
] as const
export const TEXT_ALIGNMENTS = ['left', 'center', 'right', 'justify'] as const
export const LINE_SPACINGS = ['1em', '1.25em', '1.5em', '2em'] as const
export const PARAGRAPH_SPACINGS = ['0em', '0.5em', '1em', '1.5em'] as const

const ALL_KINDS: readonly string[] = [
  ...TYPESTORY_AST_COMMANDS,
  ...TYPESTORY_SYNTAX_COMMANDS,
  ...TYPESTORY_DISPATCH_COMMANDS,
  ...TYPESTORY_STRUCTURED_COMMANDS,
  ...TYPESTORY_PAGE_COMMANDS,
  ...TYPESTORY_VIEW_COMMANDS
]

const VALUE_REQUIRED: ReadonlySet<TypeStoryRibbonCommandKind> = new Set([
  'setTextColor',
  'setFontFamily',
  'setFontSize',
  'setFontWeight',
  'setTextAlign',
  'setParagraphLineSpacing',
  'setParagraphSpacing',
  'insertTable',
  'setTableColumns',
  'insertImage',
  'setImageWidth',
  'insertFigureCaption',
  'insertMath',
  'setPageMargin',
  'setPageLayout',
  'setDocumentTitle',
  'insertInclude',
  'setNavigationPaneView'
])

export const PAGE_MARGINS = ['14pt', '24pt', '36pt'] as const
export const PAGE_LAYOUTS = ['a4', 'a4-landscape', 'us-letter'] as const

const VALUE_ALLOWLISTS: Partial<Record<TypeStoryRibbonCommandKind, readonly string[]>> = {
  setFontSize: FONT_SIZES,
  setFontWeight: FONT_WEIGHTS,
  setTextAlign: TEXT_ALIGNMENTS,
  setParagraphLineSpacing: LINE_SPACINGS,
  setParagraphSpacing: PARAGRAPH_SPACINGS,
  setTableColumns: TABLE_COLUMN_TRACKS,
  setImageWidth: IMAGE_WIDTHS,
  insertMath: MATH_MODES,
  setPageMargin: PAGE_MARGINS,
  setPageLayout: PAGE_LAYOUTS,
  setNavigationPaneView: NAVIGATION_PANE_VIEWS
}

/** 表格尺寸 `RxC`（行 1–20，列 1–10），纯语法约束，不含语义模型。 */
export function parseTableSize(value: unknown): { rows: number; cols: number } | null {
  if (typeof value !== 'string') return null
  const match = /^([1-9]|1[0-9]|20)x([1-9]|10)$/.exec(value)
  if (!match) return null
  return { rows: Number(match[1]), cols: Number(match[2]) }
}

/** 题注文本：单行、非空、≤120 字，不含 Typst 内容块定界符。 */
export function isPlausibleCaption(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > 120) return false
  return !/[\[\]\r\n\t\u0000-\u001f]/.test(trimmed)
}

export interface TypeStoryImageInsert {
  path: string
  width: string
}

/** `insertImage` 的取值是 JSON `{"path":"...","width":"50%"}`；路径只作 Typst 字符串字面量。 */
export function parseTypeStoryImageInsert(value: unknown): TypeStoryImageInsert | null {
  if (typeof value !== 'string' || value.length > 512) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(value)
  } catch {
    return null
  }
  if (typeof parsed !== 'object' || parsed === null) return null
  const record = parsed as Record<string, unknown>
  if (typeof record.path !== 'string' || typeof record.width !== 'string') return null
  const path = record.path.trim()
  if (path.length === 0 || path.length > 240) return null
  if (/["\r\n\t\u0000-\u001f]/.test(path)) return null
  if (!(IMAGE_WIDTHS as readonly string[]).includes(record.width)) return null
  return { path, width: record.width }
}

/** 字体族名合法性：任意可写入 Typst 字符串字面量的非空名称（不作为“已安装”判定）。 */
export function isPlausibleFontFamilyName(value: unknown): value is string {
  if (typeof value !== "string") return false
  const trimmed = value.trim()
  if (trimmed.length === 0 || trimmed.length > 128) return false
  return !/[\\"<>\r\n\t\u0000-\u001f]/.test(trimmed)
}

export function normalizeTypeStoryRibbonCommand(
  value: unknown
): TypeStoryRibbonCommand | null {
  if (typeof value !== 'object' || value === null) return null
  const record = value as Record<string, unknown>
  if (typeof record.kind !== 'string' || !ALL_KINDS.includes(record.kind)) return null
  const kind = record.kind as TypeStoryRibbonCommandKind
  const allowed = VALUE_ALLOWLISTS[kind]
  if (VALUE_REQUIRED.has(kind)) {
    if (typeof record.value !== 'string') return null
    if (kind === 'setFontFamily') return isPlausibleFontFamilyName(record.value) ? { kind, value: record.value.trim() } : null
    if (kind === 'insertTable') return parseTableSize(record.value) ? { kind, value: record.value } : null
    if (kind === 'insertImage') return parseTypeStoryImageInsert(record.value) ? { kind, value: record.value } : null
    if (kind === 'insertFigureCaption') return isPlausibleCaption(record.value) ? { kind, value: record.value.trim() } : null
    if (kind === 'setDocumentTitle') {
      const title = record.value.trim()
      return title.length > 0 && title.length <= 200 && !/[\r\n]/.test(title) ? { kind, value: title } : null
    }
    if (kind === 'insertInclude') {
      const rel = record.value.trim()
      return rel.length > 0 && rel.length <= 240 && !rel.startsWith('/') && !rel.includes('\\') &&
        !rel.includes('..') && !/[\r\n"]/.test(rel) ? { kind, value: rel } : null
    }
    if (allowed) return allowed.includes(record.value) ? { kind, value: record.value } : null
    if (!/^#[0-9a-fA-F]{6}$/.test(record.value)) return null
    return { kind, value: record.value.toUpperCase() }
  }
  if (record.value !== undefined) return null
  return { kind }
}

export function isTypeStoryRibbonState(value: unknown): value is TypeStoryRibbonState {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.revision === 'number' &&
    Array.isArray(record.activeCommands) &&
    record.activeCommands.every((item) => typeof item === 'string')
  )
}
