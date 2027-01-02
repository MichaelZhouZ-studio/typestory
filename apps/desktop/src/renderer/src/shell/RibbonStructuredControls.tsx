/**
 * TypeStory 结构化元素能力面按钮（BSL 1.1，v0.1.2 阶段二）。
 *
 * 按「图纸拼图判据」排布：插入 → 表格 / 插图 / 链接 / 符号；引用 → 目录 / 文献 / 交叉引用。
 * 每个控件只发出 TypeStoryRibbonCommand；link / footnote / reference / label / outline / math
 * 复用底座 insert-menu 原子，table / image / figure 走 TypeStory 纯函数语法变换，
 * 全部经同一语法补丁通路落成 Typst 源码补丁并增量重编译；按钮态从源码反查。
 */
import { useEffect, useState, type ReactElement } from 'react'
import {
  IMAGE_WIDTHS,
  TABLE_COLUMN_TRACKS,
  type TypeStoryRibbonCommand,
  type TypeStoryRibbonState
} from '@tylina/editor-host/typestory-ribbon'
import { LucideIcon, type LucideName } from './LucideIcon'

const EMPTY_STATE: TypeStoryRibbonState = {
  activeCommands: [],
  fontFamily: '',
  fontSize: '',
  fontWeight: '',
  textColor: '',
  alignment: 'left',
  lineSpacing: '',
  paragraphSpacing: '',
  heading: 0,
  listKind: 'none',
  hasSelection: false,
  revision: 0,
  selectionStart: 0,
  selectionEnd: 0,
  snippet: '',
  imageWidth: '',
  tableColumns: '',
  figureCaption: '', pageMargin: '', pageLayout: '', documentTitle: ''
}

const TABLE_COLUMN_LABELS: Record<string, string> = {
  equal: '等宽列',
  'first-wide': '首列加宽',
  'last-wide': '末列加宽'
}

const IMAGE_WIDTH_OPTIONS = IMAGE_WIDTHS.map((width) => ({ value: width, label: width }))
const TABLE_COLUMN_OPTIONS = TABLE_COLUMN_TRACKS.map((value) => ({
  value,
  label: TABLE_COLUMN_LABELS[value] ?? value
}))

interface StructuredButtonSpec {
  id: string
  label: string
  icon: LucideName
  command: TypeStoryRibbonCommand
  activeKey?: string
}

const TABLE_BUTTONS: StructuredButtonSpec[] = [
  {
    id: 'insert-table',
    label: '表格',
    icon: 'table',
    command: { kind: 'insertTable', value: '3x3' },
    activeKey: 'insertTable'
  }
]

const LINK_BUTTONS: StructuredButtonSpec[] = [
  { id: 'insert-link', label: '链接', icon: 'link', command: { kind: 'insertLink' }, activeKey: 'insertLink' }
]

const MATH_BUTTONS: StructuredButtonSpec[] = [
  { id: 'insert-math-inline', label: '行内公式', icon: 'sigma', command: { kind: 'insertMath', value: 'inline' }, activeKey: 'insertMath:inline' },
  { id: 'insert-math-block', label: '块公式', icon: 'sigma', command: { kind: 'insertMath', value: 'block' }, activeKey: 'insertMath:block' }
]

const TOC_BUTTONS: StructuredButtonSpec[] = [
  { id: 'insert-toc', label: '目录', icon: 'list-tree', command: { kind: 'insertToc' }, activeKey: 'insertToc' }
]

const INSERT_BUTTONS: StructuredButtonSpec[] = [
  { id: 'insert-caption', label: '题注', icon: 'quote', command: { kind: 'insertFigureCaption', value: '图 1' }, activeKey: 'insertFigureCaption' },
  { id: 'insert-reference', label: '交叉引用', icon: 'quote', command: { kind: 'insertReference' }, activeKey: 'insertReference' },
  { id: 'insert-label', label: '标签', icon: 'link', command: { kind: 'insertLabel' }, activeKey: 'insertLabel' }
] as const satisfies StructuredButtonSpec[]

const BIBLIOGRAPHY_BUTTONS: StructuredButtonSpec[] = [
  { id: 'insert-footnote', label: '脚注', icon: 'book-text', command: { kind: 'insertFootnote' }, activeKey: 'insertFootnote' }
] as const satisfies StructuredButtonSpec[]

/** 该 (tab, group) 是否有真实控件；其余控件由 Word 空架子规格渲染为非交互占位。 */
export function hasStructuredControls(tab: string, group: string): boolean {
  if (tab === 'insert') return ['表格', '插图', '链接', '符号'].includes(group)
  if (tab === 'references') return ['目录', '脚注', '题注'].includes(group)
  return false
}

function execute(command: TypeStoryRibbonCommand): void {
  if (typeof window === 'undefined') return
  window.tylina?.typestoryRibbon?.execute(command)
}

function StructuredButton({
  spec,
  active
}: {
  spec: StructuredButtonSpec
  active: boolean
}): ReactElement {
  return (
    <button
      type="button"
      className="tsRibbonControl"
      data-testid={`ts-cmd-${spec.id}`}
      data-command={spec.command.kind}
      title={spec.label}
      aria-label={spec.label}
      aria-pressed={spec.activeKey ? active : undefined}
      onClick={() => execute(spec.command)}
    >
      <LucideIcon name={spec.icon} size={15} />
    </button>
  )
}

export function RibbonStructuredControls({
  tab,
  group
}: {
  tab: string
  group: string
}): ReactElement | null {
  const [state, setState] = useState<TypeStoryRibbonState>(EMPTY_STATE)
  const [imagePath, setImagePath] = useState('')
  const [imageWidth, setImageWidth] = useState<string>('50%')

  useEffect(() => {
    const ribbon = window.tylina?.typestoryRibbon
    if (!ribbon) return
    return ribbon.onState((next) => setState(next))
  }, [])

  const active = new Set(state.activeCommands)
  const pressed = (spec: StructuredButtonSpec): boolean =>
    Boolean(spec.activeKey && active.has(spec.activeKey))

  if (tab === 'insert' && group === '表格') {
    const columnsValue = TABLE_COLUMN_TRACKS.includes(state.tableColumns as (typeof TABLE_COLUMN_TRACKS)[number])
      ? state.tableColumns
      : ''
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-表格">
        <div className="tsRibbonRow">
          {TABLE_BUTTONS.map((spec) => (
            <StructuredButton key={spec.id} spec={spec} active={pressed(spec)} />
          ))}
          <button
            type="button"
            className="tsRibbonControl"
            data-testid="ts-cmd-edit-table"
            title="编辑表格"
            aria-label="编辑表格"
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('typestory:open-table-editor'))
              }
            }}
          >
            <LucideIcon name="list-tree" size={15} />
          </button>
          <select data-atom="typestory-select"
            className="tsRibbonSelect"
            data-testid="ts-cmd-table-columns"
            aria-label="列宽"
            title="列宽"
            value={columnsValue}
            onChange={(event) => {
              if (event.target.value) execute({ kind: 'setTableColumns', value: event.target.value })
            }}
          >
            <option value="">列宽</option>
            {TABLE_COLUMN_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>
    )
  }

  if (tab === 'insert' && group === '插图') {
    const widthValue = IMAGE_WIDTHS.includes(state.imageWidth as (typeof IMAGE_WIDTHS)[number])
      ? state.imageWidth
      : ''
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-插图">
        <div className="tsRibbonRow">
          <input
            className="tsRibbonInput"
            data-testid="ts-cmd-image-path"
            aria-label="图片路径"
            title="图片路径（相对文档）"
            placeholder="图片路径"
            value={imagePath}
            onChange={(event) => setImagePath(event.target.value)}
          />
          <select data-atom="typestory-select"
            className="tsRibbonSelect"
            data-testid="ts-cmd-image-width"
            aria-label="插入宽度"
            title="插入宽度"
            value={imageWidth}
            onChange={(event) => setImageWidth(event.target.value)}
          >
            {IMAGE_WIDTH_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <button
            type="button"
            className="tsRibbonControl"
            data-testid="ts-cmd-insert-image"
            title="图片"
            aria-label="图片"
            onClick={() => {
              if (!imagePath.trim()) return
              execute({
                kind: 'insertImage',
                value: JSON.stringify({ path: imagePath.trim(), width: imageWidth })
              })
            }}
          >
            <LucideIcon name="image" size={15} />
          </button>
        </div>
        <div className="tsRibbonRow">
          <select data-atom="typestory-select"
            className="tsRibbonSelect"
            data-testid="ts-cmd-image-width-set"
            aria-label="图片大小"
            title="图片大小"
            value={widthValue}
            onChange={(event) => {
              if (event.target.value) execute({ kind: 'setImageWidth', value: event.target.value })
            }}
          >
            <option value="">图片大小</option>
            {IMAGE_WIDTH_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>
    )
  }

  if (tab === 'insert' && group === '链接') {
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-链接">
        <div className="tsRibbonRow">
          {LINK_BUTTONS.map((spec) => (
            <StructuredButton key={spec.id} spec={spec} active={pressed(spec)} />
          ))}
        </div>
      </div>
    )
  }

  if (tab === 'insert' && group === '符号') {
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-符号">
        <div className="tsRibbonRow">
          {MATH_BUTTONS.map((spec) => (
            <StructuredButton key={spec.id} spec={spec} active={pressed(spec)} />
          ))}
        </div>
      </div>
    )
  }

  if (tab === 'references' && group === '目录') {
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-目录">
        <div className="tsRibbonRow">
          {TOC_BUTTONS.map((spec) => (
            <StructuredButton key={spec.id} spec={spec} active={pressed(spec)} />
          ))}
        </div>
      </div>
    )
  }

  if (tab === 'references' && group === '脚注') {
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-脚注">
        <div className="tsRibbonRow">
          {BIBLIOGRAPHY_BUTTONS.map((spec) => (
            <StructuredButton key={spec.id} spec={spec} active={pressed(spec)} />
          ))}
        </div>
      </div>
    )
  }

  if (tab === 'references' && group === '题注') {
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-题注">
        <div className="tsRibbonRow">
          {INSERT_BUTTONS.map((spec) => (
            <StructuredButton key={spec.id} spec={spec} active={pressed(spec)} />
          ))}
        </div>
      </div>
    )
  }

  return null
}
