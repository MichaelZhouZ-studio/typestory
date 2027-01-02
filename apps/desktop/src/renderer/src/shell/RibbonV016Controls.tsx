/**
 * TypeStory v0.1.6 步骤 3 新点亮控件（BSL 1.1）。
 *
 * 只发出 `TypeStoryRibbonCommand`，由编辑面经既有
 * `prepareSourceCommand → validate → applySourceCommandPlan` 唯一通路落成语法补丁；
 * 按钮态全部来自 Typst 源码反查，不维护第二份文档模型。
 * 覆盖：分页 / 空白页 / 分隔符 / 页码 / 分栏 / 字号步进 / 段落缩进与段前段后 /
 * 交叉引用目标选择 / 查找与替换面板入口。
 */
import { useEffect, useState, type ReactElement } from 'react'
import {
  BREAK_KINDS,
  PAGE_COLUMNS,
  PAGE_NUMBERINGS,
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
  figureCaption: '',
  pageMargin: '',
  pageLayout: '',
  documentTitle: ''
}

const BREAK_LABELS: Record<string, string> = { page: '分页符', column: '分栏符' }
const NUMBERING_LABELS: Record<string, string> = {
  '1': '1, 2, 3',
  i: 'i, ii, iii',
  I: 'I, II, III',
  a: 'a, b, c',
  A: 'A, B, C',
  none: '无页码'
}
const COLUMN_LABELS: Record<string, string> = { '1': '一栏', '2': '两栏', '3': '三栏' }

const V016_GROUPS: Record<string, readonly string[]> = {
  'home/字体': ['font-grow', 'font-shrink'],
  'home/编辑': ['find', 'replace'],
  'insert/页面': ['blank-page', 'page-break'],
  'insert/链接': ['cross-reference-insert'],
  'insert/页眉和页脚': ['page-number'],
  'layout/页面设置': ['columns', 'breaks'],
  'layout/段落': ['indent-left', 'indent-right', 'space-before', 'space-after']
}

/** 该 (tab, group) 是否有 v0.1.6 步骤 3 新点亮控件。 */
export function hasV016Controls(tab: string, group: string): boolean {
  return Object.prototype.hasOwnProperty.call(V016_GROUPS, `${tab}/${group}`)
}

function execute(command: TypeStoryRibbonCommand): void {
  if (typeof window === 'undefined') return
  window.tylina?.typestoryRibbon?.execute(command)
}

function CommandButton({
  id,
  label,
  icon,
  command,
  activeKey,
  active = false
}: {
  id: string
  label: string
  icon: LucideName
  command: TypeStoryRibbonCommand
  activeKey?: string
  active?: boolean
}): ReactElement {
  return (
    <button
      type="button"
      className="tsRibbonControl"
      data-testid={`ts-cmd-${id}`}
      data-command={command.kind}
      data-active-key={activeKey}
      title={label}
      aria-label={label}
      aria-pressed={activeKey ? active : undefined}
      onClick={() => execute(command)}
    >
      <LucideIcon name={icon} size={15} />
    </button>
  )
}

function CommandSelect({
  id,
  label,
  value,
  options,
  disabled = false,
  onSelect
}: {
  id: string
  label: string
  value: string
  options: readonly { value: string; label: string }[]
  disabled?: boolean
  onSelect(value: string): void
}): ReactElement {
  return (
    <select
      className="tsRibbonSelect"
      data-atom="typestory-select"
      data-testid={`ts-cmd-${id}`}
      data-state-value={value}
      aria-label={label}
      title={label}
      value={value}
      disabled={disabled}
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

/** 段落度量数值字段：回车或失焦提交；非法输入不写补丁，由命令层提示。 */
function LengthField({
  id,
  label,
  value,
  placeholder,
  onCommit
}: {
  id: string
  label: string
  value: string
  placeholder: string
  onCommit(value: string): void
}): ReactElement {
  const [draft, setDraft] = useState(value)
  useEffect(() => { setDraft(value) }, [value])
  return (
    <label className="tsRibbonField">
      <span>{label}</span>
      <input
        type="text"
        className="tsRibbonInput"
        data-atom="typestory-input"
        data-testid={`ts-cmd-${id}`}
        data-state-value={value}
        aria-label={label}
        title={`${label}（如 2em / 12pt / 1cm）`}
        placeholder={placeholder}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            if (draft.trim()) onCommit(draft.trim())
          }
        }}
        onBlur={() => {
          if (draft.trim() && draft.trim() !== value) onCommit(draft.trim())
        }}
      />
    </label>
  )
}

export function RibbonV016Controls({ tab, group }: { tab: string; group: string }): ReactElement | null {
  const [state, setState] = useState<TypeStoryRibbonState>(EMPTY_STATE)

  useEffect(() => {
    const ribbon = window.tylina?.typestoryRibbon
    if (!ribbon) return
    return ribbon.onState((next) => setState(next))
  }, [])

  const key = `${tab}/${group}`
  if (!hasV016Controls(tab, group)) return null
  const active = new Set(state.activeCommands)
  const activeBreak = (['page', 'column'] as const).find((kind) => active.has(`insertBreak:${kind}`)) ?? ''
  const activeReference = [...active].find((entry) => entry.startsWith('insertCrossReference:'))?.slice('insertCrossReference:'.length) ?? ''

  if (key === 'home/字体') {
    return (
      <div className="tsRibbonRow" data-testid="ts-group-v016-字体">
        <CommandButton id="font-grow" label="增大字号" icon="plus" command={{ kind: 'stepFontSize', value: 'grow' }} />
        <CommandButton id="font-shrink" label="减小字号" icon="minus" command={{ kind: 'stepFontSize', value: 'shrink' }} />
      </div>
    )
  }

  if (key === 'home/编辑') {
    return (
      <div className="tsRibbonRow" data-testid="ts-group-v016-编辑">
        <CommandButton id="find" label="查找" icon="type" command={{ kind: 'openFindPanel' }} />
        <CommandButton id="replace" label="替换" icon="paintbrush" command={{ kind: 'openReplacePanel' }} />
      </div>
    )
  }

  if (key === 'insert/页面') {
    return (
      <div className="tsRibbonRow" data-testid="ts-group-v016-页面">
        <CommandButton id="blank-page" label="空白页" icon="baseline" command={{ kind: 'insertBlankPage' }}
          activeKey="insertBlankPage" active={active.has('insertBlankPage')} />
        <CommandButton id="page-break" label="分页" icon="baseline" command={{ kind: 'insertBreak', value: 'page' }}
          activeKey="insertBreak:page" active={active.has('insertBreak:page')} />
      </div>
    )
  }

  if (key === 'insert/链接') {
    const labels = state.documentLabels ?? []
    return (
      <div className="tsRibbonRow" data-testid="ts-group-v016-链接">
        <CommandSelect
          id="cross-reference-insert"
          label={labels.length > 0 ? '交叉引用' : '交叉引用（文档中没有标签）'}
          value={activeReference}
          disabled={labels.length === 0}
          options={labels.map((label) => ({ value: label, label: `@${label}` }))}
          onSelect={(value) => execute({ kind: 'insertCrossReference', value })}
        />
      </div>
    )
  }

  if (key === 'insert/页眉和页脚') {
    return (
      <div className="tsRibbonRow" data-testid="ts-group-v016-页眉和页脚">
        <CommandSelect
          id="page-number"
          label="页码"
          value={state.pageNumbering ?? ''}
          options={PAGE_NUMBERINGS.map((value) => ({ value, label: NUMBERING_LABELS[value] ?? value }))}
          onSelect={(value) => execute({ kind: 'setPageNumbering', value })}
        />
      </div>
    )
  }

  if (key === 'layout/页面设置') {
    return (
      <div className="tsRibbonRow" data-testid="ts-group-v016-页面设置">
        <CommandSelect
          id="columns"
          label="分栏"
          value={state.pageColumns ?? ''}
          options={PAGE_COLUMNS.map((value) => ({ value, label: COLUMN_LABELS[value] ?? value }))}
          onSelect={(value) => execute({ kind: 'setPageColumns', value })}
        />
        <CommandSelect
          id="breaks"
          label="分隔符"
          value={activeBreak}
          options={BREAK_KINDS.map((value) => ({ value, label: BREAK_LABELS[value] ?? value }))}
          onSelect={(value) => execute({ kind: 'insertBreak', value })}
        />
      </div>
    )
  }

  return (
    <div className="tsRibbonRow" data-testid="ts-group-v016-段落">
      <LengthField
        id="indent-left"
        label="左缩进"
        value={state.indentLeft ?? ''}
        placeholder="2em"
        onCommit={(value) => execute({ kind: 'setIndentLeft', value })}
      />
      <LengthField
        id="indent-right"
        label="右缩进"
        value={state.indentRight ?? ''}
        placeholder="2em"
        onCommit={(value) => execute({ kind: 'setIndentRight', value })}
      />
      <LengthField
        id="space-before"
        label="段前"
        value={state.spaceBefore ?? ''}
        placeholder="1em"
        onCommit={(value) => execute({ kind: 'setSpaceBefore', value })}
      />
      <LengthField
        id="space-after"
        label="段后"
        value={state.spaceAfter ?? ''}
        placeholder="1em"
        onCommit={(value) => execute({ kind: 'setSpaceAfter', value })}
      />
    </div>
  )
}
