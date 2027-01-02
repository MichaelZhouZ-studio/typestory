/**
 * TypeStory 开始选项卡能力面按钮（BSL 1.1，v0.1.1 阶段二）。
 *
 * 按「图纸拼图判据」排布：剪贴板 / 字体 / 段落 / 样式四组来自 Word 交互范式，
 * 按钮集合来自 Typst 语法能力面。每个控件只发出 TypeStoryRibbonCommand，
 * 由编辑面在唯一真源上执行纯函数语法变换与增量重编译；按钮态从源码反查。
 */
import { useEffect, useState, type ReactElement } from 'react'
import {
  FONT_SIZES,
  FONT_WEIGHTS,
  LINE_SPACINGS,
  PARAGRAPH_SPACINGS,
  type TypeStoryRibbonCommand,
  type TypeStoryRibbonState
} from '@tylina/editor-host/typestory-ribbon'
import { TextColorControl } from '@tylina/editor/text-color-control'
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

interface ToolButtonSpec {
  id: string
  label: string
  icon: LucideName
  command?: TypeStoryRibbonCommand
  dispatch?: 'undo' | 'redo' | 'selectAll' | 'paste' | 'cut' | 'copy'
  activeKey?: string
}

const CLIPBOARD_BUTTONS: ToolButtonSpec[] = [
  { id: 'paste', label: '粘贴', icon: 'clipboard-paste', dispatch: 'paste' },
  { id: 'cut', label: '剪切', icon: 'scissors', dispatch: 'cut' },
  { id: 'copy', label: '复制', icon: 'copy', dispatch: 'copy' },
  { id: 'undo', label: '撤销', icon: 'undo-2', dispatch: 'undo' },
  { id: 'redo', label: '重做', icon: 'redo-2', dispatch: 'redo' },
  { id: 'select-all', label: '全选', icon: 'check', dispatch: 'selectAll' }
]

const FONT_BUTTONS: ToolButtonSpec[] = [
  { id: 'bold', label: '加粗', icon: 'bold', command: { kind: 'toggleStrong' }, activeKey: 'toggleStrong' },
  { id: 'italic', label: '斜体', icon: 'italic', command: { kind: 'toggleEmphasis' }, activeKey: 'toggleEmphasis' },
  { id: 'underline', label: '下划线', icon: 'underline', command: { kind: 'toggleUnderline' }, activeKey: 'toggleUnderline' },
  { id: 'strike', label: '删除线', icon: 'strikethrough', command: { kind: 'toggleStrikethrough' }, activeKey: 'toggleStrikethrough' },
  { id: 'highlight', label: '高亮', icon: 'highlighter', command: { kind: 'toggleHighlight' }, activeKey: 'toggleHighlight' },
  { id: 'raw', label: '行内代码', icon: 'type', command: { kind: 'toggleRaw' }, activeKey: 'toggleRaw' },
  { id: 'superscript', label: '上标', icon: 'superscript', command: { kind: 'toggleSuperscript' }, activeKey: 'toggleSuperscript' },
  { id: 'subscript', label: '下标', icon: 'subscript', command: { kind: 'toggleSubscript' }, activeKey: 'toggleSubscript' }
]

const ALIGN_BUTTONS: ToolButtonSpec[] = [
  { id: 'align-left', label: '左对齐', icon: 'align-left', command: { kind: 'setTextAlign', value: 'left' }, activeKey: 'setTextAlign:left' },
  { id: 'align-center', label: '居中', icon: 'align-center', command: { kind: 'setTextAlign', value: 'center' }, activeKey: 'setTextAlign:center' },
  { id: 'align-right', label: '右对齐', icon: 'align-right', command: { kind: 'setTextAlign', value: 'right' }, activeKey: 'setTextAlign:right' },
  { id: 'align-justify', label: '两端对齐', icon: 'align-justify', command: { kind: 'setTextAlign', value: 'justify' }, activeKey: 'setTextAlign:justify' }
]

const LIST_BUTTONS: ToolButtonSpec[] = [
  { id: 'bullet-list', label: '无序列表', icon: 'list', command: { kind: 'setBulletList' }, activeKey: 'setBulletList' },
  { id: 'numbered-list', label: '有序列表', icon: 'list-ordered', command: { kind: 'setNumberedList' }, activeKey: 'setNumberedList' },
  { id: 'indent-increase', label: '增加缩进', icon: 'indent-increase', command: { kind: 'increaseIndent' } },
  { id: 'indent-decrease', label: '减少缩进', icon: 'indent-decrease', command: { kind: 'decreaseIndent' } }
]

const STYLE_BUTTONS: ToolButtonSpec[] = [
  { id: 'heading-1', label: '标题 1', icon: 'heading-1', command: { kind: 'setHeading1' }, activeKey: 'setHeading1' },
  { id: 'heading-2', label: '标题 2', icon: 'heading-2', command: { kind: 'setHeading2' }, activeKey: 'setHeading2' },
  { id: 'heading-3', label: '标题 3', icon: 'heading-3', command: { kind: 'setHeading3' }, activeKey: 'setHeading3' }
]

const STYLE_OPTIONS = [
  { value: 'paragraph', label: '正文', kind: 'setParagraph', activeKey: 'setParagraph' },
  { value: 'heading1', label: '标题 1', kind: 'setHeading1', activeKey: 'setHeading1' },
  { value: 'heading2', label: '标题 2', kind: 'setHeading2', activeKey: 'setHeading2' },
  { value: 'heading3', label: '标题 3', kind: 'setHeading3', activeKey: 'setHeading3' },
  { value: 'heading4', label: '标题 4', kind: 'setHeading4', activeKey: 'setHeading4' },
  { value: 'heading5', label: '标题 5', kind: 'setHeading5', activeKey: 'setHeading5' },
  { value: 'heading6', label: '标题 6', kind: 'setHeading6', activeKey: 'setHeading6' },
  { value: 'bullet', label: '无序列表', kind: 'setBulletList', activeKey: 'setBulletList' },
  { value: 'numbered', label: '有序列表', kind: 'setNumberedList', activeKey: 'setNumberedList' },
  { value: 'term', label: '术语列表', kind: 'setTermList', activeKey: 'setTermList' }
] as const

function execute(command: TypeStoryRibbonCommand): void {
  if (typeof window === 'undefined') return
  window.tylina?.typestoryRibbon?.execute(command)
}

function ToolButton({
  spec,
  active,
  disabled = false
}: {
  spec: ToolButtonSpec
  active: boolean
  disabled?: boolean
}): ReactElement {
  return (
    <button
      type="button"
      className="tsRibbonControl"
      data-testid={`ts-cmd-${spec.id}`}
      data-command={spec.command?.kind ?? spec.dispatch}
      title={spec.label}
      aria-label={spec.label}
      aria-pressed={spec.activeKey ? active : undefined}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (spec.command) execute(spec.command)
        // 粘贴 / 剪切 / 复制走 Ribbon 唯一命令通路（编辑面侧落底座剪贴板控制器原子）。
        else if (spec.dispatch === 'paste') execute({ kind: 'pasteClipboard' })
        else if (spec.dispatch === 'cut') execute({ kind: 'cutSelection' })
        else if (spec.dispatch === 'copy') execute({ kind: 'copySelection' })
        else if (spec.dispatch === 'undo') window.tylina?.editorCommands?.dispatchUndo()
        else if (spec.dispatch === 'redo') window.tylina?.editorCommands?.dispatchRedo()
        else if (spec.dispatch === 'selectAll') window.tylina?.editorCommands?.dispatchSelectAll()
      }}
    >
      <LucideIcon name={spec.icon} size={15} />
    </button>
  )
}

function ToolSelect({
  testId,
  label,
  value,
  options,
  onSelect
}: {
  testId: string
  label: string
  value: string
  options: readonly { value: string; label: string }[]
  onSelect(value: string): void
}): ReactElement {
  return (
    <select
      className="tsRibbonSelect"
      data-atom="typestory-select"
      data-state-value={value}
      data-testid={testId}
      aria-label={label}
      title={label}
      value={value}
      onChange={(event) => {
        if (event.target.value) onSelect(event.target.value)
      }}
    >
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  )
}

function FontCombobox({ state }: { state: TypeStoryRibbonState }): ReactElement {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const families = state.fontFamilies ?? []
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const visible = normalizedQuery
    ? families.filter((family) => family.toLocaleLowerCase().includes(normalizedQuery))
    : families
  const unavailable = state.fontServiceStatus !== 'ready'
  const listboxId = 'ts-font-family-listbox'
  const select = (family: string): void => {
    setQuery(family)
    setOpen(false)
    execute({ kind: 'setFontFamily', value: family })
  }
  return (
    <div
      className="tsFontCombobox"
      data-testid="ts-cmd-font-family"
      data-atom="typestory-font-combobox"
      data-state-value={state.fontFamily}
      data-font-service={state.fontServiceStatus ?? 'unavailable'}
    >
      <input
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open && !unavailable}
        aria-controls={listboxId}
        aria-activedescendant={open && visible[activeIndex] ? `ts-font-option-${activeIndex}` : undefined}
        aria-label="字体"
        aria-describedby={unavailable || state.fontNotice ? 'ts-font-service-status' : undefined}
        data-testid="ts-cmd-font-family-search"
        data-font-count={families.length}
        data-visible-count={visible.length}
        disabled={unavailable}
        placeholder={unavailable ? '字体' : `搜索 ${families.length} 个本机字体…`}
        value={open ? query : state.fontFamily || query}
        onFocus={() => { setQuery(''); setActiveIndex(0); setOpen(true) }}
        onBlur={() => setOpen(false)}
        onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); setOpen(true) }}
        onKeyDown={(event) => {
          if (unavailable) return
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
            setActiveIndex((index) => Math.min(index + 1, Math.max(visible.length - 1, 0)))
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setActiveIndex((index) => Math.max(index - 1, 0))
          } else if (event.key === 'Enter' && open && visible[activeIndex]) {
            event.preventDefault()
            select(visible[activeIndex])
          } else if (event.key === 'Escape') {
            setOpen(false)
          }
        }}
      />
      {open && !unavailable && (
        <ul id={listboxId} role="listbox" aria-label="本机字体" className="tsFontComboboxList">
          {visible.map((family, index) => (
            <li
              key={family}
              id={`ts-font-option-${index}`}
              role="option"
              aria-selected={family === state.fontFamily}
              data-testid="ts-font-option"
              data-value={family}
              className={index === activeIndex ? 'tsFontComboboxOption tsFontComboboxOptionActive' : 'tsFontComboboxOption'}
              onMouseDown={(event) => { event.preventDefault(); select(family) }}
            >
              {family}
            </li>
          ))}
          {visible.length === 0 && <li className="tsFontComboboxEmpty">没有匹配的本机字体</li>}
        </ul>
      )}
      {(unavailable || state.fontNotice) && (
        <span id="ts-font-service-status" role="status" className="tsFontServiceStatus" data-testid="ts-font-service-status">
          {state.fontNotice || '字体服务不可用'}
        </span>
      )}
    </div>
  )
}

export function RibbonHomeControls({ group }: { group: string }): ReactElement | null {
  const [state, setState] = useState<TypeStoryRibbonState>(EMPTY_STATE)

  useEffect(() => {
    const ribbon = window.tylina?.typestoryRibbon
    if (!ribbon) return
    return ribbon.onState((next) => setState(next))
  }, [])

  const active = new Set(state.activeCommands)

  if (group === '剪贴板') {
    return (
      <div className="tsRibbonRow" data-testid="ts-group-controls-剪贴板">
        {CLIPBOARD_BUTTONS.map((spec) => (
          <ToolButton
            key={spec.id}
            spec={spec}
            active={false}
            disabled={
              (spec.dispatch === 'undo' && state.canUndo === false) ||
              (spec.dispatch === 'redo' && state.canRedo === false)
            }
          />
        ))}
      </div>
    )
  }

  if (group === '字体') {
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-字体">
        <div className="tsRibbonRow">
          <FontCombobox state={state} />
          <ToolSelect
            testId="ts-cmd-font-size" label="字号" value={state.fontSize}
            options={FONT_SIZES.map((size) => ({ value: size, label: size }))}
            onSelect={(value) => execute({ kind: 'setFontSize', value })}
          />
          <ToolSelect
            testId="ts-cmd-font-weight" label="字重" value={state.fontWeight}
            options={FONT_WEIGHTS.map((weight) => ({ value: weight, label: weight }))}
            onSelect={(value) => execute({ kind: 'setFontWeight', value })}
          />
        </div>
        <div className="tsRibbonRow">
          {FONT_BUTTONS.map((spec) => (
            <ToolButton key={spec.id} spec={spec} active={Boolean(spec.activeKey && active.has(spec.activeKey))} />
          ))}
          <span className="tsRibbonColorHost" data-testid="ts-cmd-text-color-state" data-value={state.textColor}>
            <TextColorControl
              contextKey={`${state.revision}:${state.selectionStart}:${state.selectionEnd}`}
              triggerClassName="tsRibbonControl tsRibbonColorTrigger"
              triggerTestId="ts-cmd-text-color"
              triggerContent={<LucideIcon name="palette" size={15} />}
              labels={{
                trigger: '字体颜色',
                palette: '调色盘',
                hue: '色相',
                hexColor: '十六进制颜色',
                applyColor: '应用颜色',
                red: '红',
                green: '绿',
                blue: '蓝'
              }}
              onColor={(color) => execute({ kind: 'setTextColor', value: color })}
            />
          </span>
        </div>
      </div>
    )
  }

  if (group === '段落') {
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-段落">
        <div className="tsRibbonRow">
          {ALIGN_BUTTONS.map((spec) => (
            <ToolButton key={spec.id} spec={spec} active={Boolean(spec.activeKey && active.has(spec.activeKey))} />
          ))}
          {LIST_BUTTONS.map((spec) => (
            <ToolButton key={spec.id} spec={spec} active={Boolean(spec.activeKey && active.has(spec.activeKey))} />
          ))}
        </div>
        <div className="tsRibbonRow">
          <ToolSelect
            testId="ts-cmd-line-spacing" label="行距" value={state.lineSpacing}
            options={LINE_SPACINGS.map((value) => ({ value, label: value }))}
            onSelect={(value) => execute({ kind: 'setParagraphLineSpacing', value })}
          />
          <ToolSelect
            testId="ts-cmd-paragraph-spacing" label="段距" value={state.paragraphSpacing}
            options={PARAGRAPH_SPACINGS.map((value) => ({ value, label: value }))}
            onSelect={(value) => execute({ kind: 'setParagraphSpacing', value })}
          />
        </div>
      </div>
    )
  }

  if (group === '样式') {
    const activeStyle = STYLE_OPTIONS.find((option) => active.has(option.activeKey))?.value ?? 'paragraph'
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-样式">
        <div className="tsRibbonRow">
          <select
            className="tsRibbonSelect"
            data-testid="ts-cmd-style"
            aria-label="段落样式"
            value={activeStyle}
            onChange={(event) => {
              const option = STYLE_OPTIONS.find((item) => item.value === event.target.value)
              if (option) execute({ kind: option.kind })
            }}
          >
            {STYLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          {STYLE_BUTTONS.map((spec) => (
            <ToolButton key={spec.id} spec={spec} active={Boolean(spec.activeKey && active.has(spec.activeKey))} />
          ))}
        </div>
      </div>
    )
  }

  return null
}
