import { isFeatureEnabled } from '@tylina/editor-host/typestory-feature-registry'
import IconArrowsMaximize from '@tabler/icons-react/dist/esm/icons/IconArrowsMaximize.mjs'
import IconArrowsMinimize from '@tabler/icons-react/dist/esm/icons/IconArrowsMinimize.mjs'
import IconBold from '@tabler/icons-react/dist/esm/icons/IconBold.mjs'
import IconBraces from '@tabler/icons-react/dist/esm/icons/IconBraces.mjs'
import IconCode from '@tabler/icons-react/dist/esm/icons/IconCode.mjs'
import IconHighlight from '@tabler/icons-react/dist/esm/icons/IconHighlight.mjs'
import IconItalic from '@tabler/icons-react/dist/esm/icons/IconItalic.mjs'
import IconStrikethrough from '@tabler/icons-react/dist/esm/icons/IconStrikethrough.mjs'
import IconSitemap from '@tabler/icons-react/dist/esm/icons/IconSitemap.mjs'
import IconTable from '@tabler/icons-react/dist/esm/icons/IconTable.mjs'
import IconUnderline from '@tabler/icons-react/dist/esm/icons/IconUnderline.mjs'
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type JSX,
  type KeyboardEvent,
  type PointerEvent
} from 'react'

import type { FormatCommand } from '@tylina/editor-host/editor-commands'
import type {
  WorkspaceAgentSkillId
} from '@tylina/editor-host/workspace-agent-skills'
import type {
  DocumentContext,
  SourceCommandKind
} from '@tylina/document-intelligence'
import { useI18n } from '../app/locale'
import { selectionLadderShortcutLabel } from './keyboard-shortcuts'
import { createDocumentSelectionActionModel } from './selection-action-model'
import { DocumentSelectionAgentControl } from './selection-agent-menu'
import { DocumentSelectionOverflowMenu } from './selection-overflow-menu'
import { TextColorControl } from './text-color-control'

export type SelectionFormatCommand = Extract<
  FormatCommand,
  | 'toggleStrong'
  | 'toggleEmphasis'
  | 'toggleUnderline'
  | 'toggleRaw'
  | 'toggleHighlight'
  | 'toggleStrikethrough'
>

export interface SelectedVisualStructure {
  kind: 'table' | 'mermaid'
  wholeSelection: boolean
  tableColumns?: number
  tableRows?: number
}

export interface DocumentSelectionToolbarProps {
  selectedVisualStructure: SelectedVisualStructure | null
  context: DocumentContext | null
  selectionKey: string
  onFormat: (command: SelectionFormatCommand) => void
  onTextColor?: (color: string) => void
  onBlockCommand: (command: SourceCommandKind) => void
  canShrinkSelection: boolean
  onExpandSelection: () => void
  onShrinkSelection: () => void
  onOpenSourceLens: () => void
  onOpenTableEditor: () => void
  onOpenMermaidEditor: () => void
  onAskAgent?: (skillId?: WorkspaceAgentSkillId) => void
  onCopy?: () => void
  onCut?: () => void
  onShowInNodes?: () => void
  onDuplicateBelow?: () => void
  onInsertBelow?: () => void
  onDeleteBlock?: () => void
}

export function DocumentSelectionToolbar({
  selectedVisualStructure,
  context,
  selectionKey,
  onFormat,
  onTextColor,
  onBlockCommand,
  canShrinkSelection,
  onExpandSelection,
  onShrinkSelection,
  onOpenSourceLens,
  onOpenTableEditor,
  onOpenMermaidEditor,
  onAskAgent,
  onCopy,
  onCut,
  onShowInNodes,
  onDuplicateBelow,
  onInsertBelow,
  onDeleteBlock
}: DocumentSelectionToolbarProps): JSX.Element {
  const { t } = useI18n()
  const retainSelection = (event: PointerEvent<HTMLButtonElement>): void => {
    event.preventDefault()
    event.stopPropagation()
  }
  const actionModel = createDocumentSelectionActionModel({
    context,
    selectedVisualStructure,
    hasTextColorAction: Boolean(onTextColor)
  })
  const showFormatting = actionModel.formatCommands.length > 0
  const isListContext = context?.kind === 'bulletList' || context?.kind === 'numberedList'

  return (
    <div
      className="documentSelectionToolbar"
      data-testid="document-selection-toolbar"
      role="toolbar"
      aria-label={t('selection.toolbar')}
      onPointerDown={(event) => {
        if (!(event.target instanceof HTMLInputElement)) event.preventDefault()
        event.stopPropagation()
      }}
      onClick={(event) => event.stopPropagation()}
    >
      {actionModel.showBlockType ? (
        <DocumentBlockTypeControl
          context={context}
          onCommand={onBlockCommand}
          onPointerDown={retainSelection}
        />
      ) : null}
      {actionModel.showBlockType ? <ToolbarDivider /> : null}
      {actionModel.visualTool === 'table' && selectedVisualStructure?.wholeSelection ? (
        <ToolbarButton action="editTable" label={t('menu.visualTable')} onPointerDown={retainSelection} onClick={onOpenTableEditor}>
          <IconTable size={15} stroke={1.7} />
        </ToolbarButton>
      ) : actionModel.visualTool === 'mermaid' ? (
        <ToolbarButton action="editMermaid" label={t('menu.mermaidDiagram')} onPointerDown={retainSelection} onClick={onOpenMermaidEditor}>
          <IconSitemap size={15} stroke={1.7} />
        </ToolbarButton>
      ) : showFormatting ? (
        <>
          {actionModel.formatCommands.map((command) => (
            <SelectionFormatButton
              key={command}
              command={command}
              active={isSelectionFormatActive(context, command)}
              onPointerDown={retainSelection}
              onClick={() => onFormat(command)}
            />
          ))}
          {actionModel.showTextColor ? (
            <TextColorControl
              contextKey={selectionKey}
              labels={{
                trigger: t('selection.textColor'),
                palette: t('selection.colorPalette'),
                hue: t('selection.hue'),
                hexColor: t('selection.hexColor'),
                applyColor: t('selection.applyColor'),
                red: t('selection.red'),
                green: t('selection.green'),
                blue: t('selection.blue')
              }}
              onColor={(color) => onTextColor?.(color)}
              onPointerDown={retainSelection}
            />
          ) : null}
          {actionModel.visualTool === 'table' ? (
            <>
              <ToolbarDivider />
              <ToolbarButton action="editTable" label={t('menu.visualTable')} onPointerDown={retainSelection} onClick={onOpenTableEditor}>
                <IconTable size={15} stroke={1.7} />
              </ToolbarButton>
            </>
          ) : null}
        </>
      ) : null}
      {actionModel.visualTool || showFormatting ? <ToolbarDivider /> : null}
      <ToolbarButton action="shrinkSelection" disabled={!canShrinkSelection} label={t('selection.shrink')} shortcut={selectionLadderShortcutLabel('shrink')} onPointerDown={retainSelection} onClick={onShrinkSelection}>
        <IconArrowsMinimize size={15} stroke={1.7} />
      </ToolbarButton>
      <ToolbarButton action="expandSelection" label={t('selection.expand')} shortcut={selectionLadderShortcutLabel('expand')} onPointerDown={retainSelection} onClick={onExpandSelection}>
        <IconArrowsMaximize size={15} stroke={1.7} />
      </ToolbarButton>
      <ToolbarDivider />
      {onAskAgent && isFeatureEnabled('selection-agent-menu') ? (
        <DocumentSelectionAgentControl
          selectionKey={selectionKey}
          context={context}
          selectedVisualStructure={selectedVisualStructure}
          onAskAgent={onAskAgent}
          onPointerDown={retainSelection}
        />
      ) : null}
      <ToolbarButton action="editSource" testId="source-lens-button" label={t('selection.editSource')} onPointerDown={retainSelection} onClick={onOpenSourceLens}>
        <IconBraces size={15} stroke={1.7} />
      </ToolbarButton>
      <DocumentSelectionOverflowMenu
        selectionKey={selectionKey}
        onCopy={onCopy}
        onCut={onCut}
        onIndent={isListContext ? () => onBlockCommand('indentList') : undefined}
        onOutdent={isListContext ? () => onBlockCommand('outdentList') : undefined}
        onShowInNodes={onShowInNodes}
        onDuplicateBelow={onDuplicateBelow}
        onInsertBelow={onInsertBelow}
        onDeleteBlock={onDeleteBlock}
        onPointerDown={retainSelection}
      />
    </div>
  )
}

function SelectionFormatButton({
  command,
  active,
  onPointerDown,
  onClick
}: {
  command: SelectionFormatCommand
  active: boolean
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  onClick: () => void
}): JSX.Element {
  const { t } = useI18n()
  const details = {
    toggleStrong: {
      label: t('menu.strongEmphasis'),
      icon: <IconBold size={15} stroke={1.9} />
    },
    toggleEmphasis: {
      label: t('menu.emphasis'),
      icon: <IconItalic size={15} stroke={1.9} />
    },
    toggleUnderline: {
      label: t('menu.underline'),
      icon: <IconUnderline size={15} stroke={1.9} />
    },
    toggleRaw: {
      label: t('menu.rawText'),
      icon: <IconCode size={15} stroke={1.8} />
    },
    toggleStrikethrough: {
      label: t('menu.strikethrough'),
      icon: <IconStrikethrough size={15} stroke={1.8} />
    },
    toggleHighlight: {
      label: t('menu.highlight'),
      icon: <IconHighlight size={15} stroke={1.8} />
    }
  } satisfies Record<SelectionFormatCommand, { label: string; icon: JSX.Element }>
  return (
    <ToolbarButton
      action={command}
      active={active}
      label={details[command].label}
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      {details[command].icon}
    </ToolbarButton>
  )
}

function isSelectionFormatActive(
  context: DocumentContext | null,
  command: SelectionFormatCommand
): boolean {
  if (command === 'toggleStrong') return Boolean(context?.styles.includes('strong'))
  if (command === 'toggleEmphasis') return Boolean(context?.styles.includes('emphasis'))
  if (command === 'toggleRaw') return Boolean(context?.styles.includes('raw'))
  return false
}

function ToolbarDivider(): JSX.Element {
  return <span className="documentSelectionToolbarDivider" aria-hidden="true" />
}

export function DocumentBlockTypeControl({
  context,
  showDisclosure = true,
  onCommand,
  onPointerDown,
  onOpenChange,
  renderMenu
}: {
  context: DocumentContext | null
  showDisclosure?: boolean
  onCommand: (command: SourceCommandKind) => void
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  onOpenChange?: (open: boolean) => void
  renderMenu?: (close: () => void) => JSX.Element
}): JSX.Element {
  const { t } = useI18n()
  const [isOpen, setIsOpen] = useState(false)
  const controlRef = useRef<HTMLSpanElement>(null)
  const contextKey = context
    ? `${context.kind}:${context.headingLevel ?? 0}:${context.range.start.offset}:${context.range.end.offset}`
    : 'none'
  useEffect(() => {
    if (!isOpen) return
    setIsOpen(false)
    onOpenChange?.(false)
  }, [contextKey])
  useEffect(() => {
    if (!isOpen) return
    const close = (): void => {
      setIsOpen(false)
      onOpenChange?.(false)
    }
    const closeOutside = (event: globalThis.PointerEvent): void => {
      if (event.target instanceof Node && controlRef.current?.contains(event.target)) return
      close()
    }
    const closeOnEscape = (event: globalThis.KeyboardEvent): void => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('pointerdown', closeOutside, true)
    window.addEventListener('keydown', closeOnEscape, true)
    window.addEventListener('blur', close)
    return () => {
      window.removeEventListener('pointerdown', closeOutside, true)
      window.removeEventListener('keydown', closeOnEscape, true)
      window.removeEventListener('blur', close)
    }
  }, [isOpen, onOpenChange])
  const status = blockStatus(context?.kind ?? null, context?.headingLevel)

  return (
    <span className="documentBlockTypeControl" ref={controlRef}>
      <button
        type="button"
        className="documentBlockTypeButton"
        data-context-kind={context?.kind ?? 'unknown'}
        aria-label={t('documentContext.blockType')}
        aria-expanded={isOpen}
        data-show-disclosure={showDisclosure ? 'true' : 'false'}
        title={t('documentContext.blockType')}
        onPointerDown={onPointerDown}
        onClick={() => {
          const nextOpen = !isOpen
          setIsOpen(nextOpen)
          onOpenChange?.(nextOpen)
        }}
      >
        <span>{status}</span>
        {showDisclosure ? (
          <span className="documentBlockTypeDisclosure" aria-hidden="true">⌄</span>
        ) : null}
      </button>
      {isOpen ? (
        renderMenu ? renderMenu(() => {
          setIsOpen(false)
          onOpenChange?.(false)
        }) : (
          <span className="documentBlockTypeMenu" role="menu">
            <DocumentBlockTypeGrid
              context={context}
              onCommand={(command) => {
                setIsOpen(false)
                onOpenChange?.(false)
                onCommand(command)
              }}
              onPointerDown={onPointerDown}
            />
          </span>
        )
      ) : null}
    </span>
  )
}

const BLOCK_TYPE_COMMANDS = [
  { command: 'setParagraph', status: 'T', label: 'documentContext.paragraph' },
  ...([1, 2, 3, 4, 5, 6] as const).map((level) => ({
    command: `setHeading${level}` as const,
    status: `H${level}`,
    label: `quickInsert.heading${level}` as const
  })),
  { command: 'setBulletList', status: '•', label: 'menu.bulletList' },
  { command: 'setNumberedList', status: '1.', label: 'menu.numberedList' },
  { command: 'setTermList', status: '/', label: 'menu.termList' }
] as const

export function DocumentBlockTypeGrid({
  context,
  onCommand,
  onPointerDown
}: {
  context: DocumentContext | null
  onCommand: (command: SourceCommandKind) => void
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
}): JSX.Element {
  const { t } = useI18n()
  return (
    <span className="documentBlockTypeGrid">
      {BLOCK_TYPE_COMMANDS.map((option) => (
        <BlockTypeMenuButton
          key={option.command}
          command={option.command}
          label={t(option.label)}
          status={option.status}
          active={isBlockCommandActive(context, option.command)}
          onPointerDown={onPointerDown}
          onClick={() => onCommand(option.command)}
        />
      ))}
    </span>
  )
}

function BlockTypeMenuButton({
  command,
  label,
  status,
  active,
  onPointerDown,
  onClick
}: {
  command: SourceCommandKind
  label: string
  status: string
  active: boolean
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  onClick: () => void
}): JSX.Element {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={active}
      data-block-command={command}
      aria-label={label}
      data-tooltip={label}
      data-active={active ? 'true' : undefined}
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      <span>{status}</span>
      <strong>{label}</strong>
      {active ? <span className="documentBlockTypeCheck" aria-hidden="true">✓</span> : null}
    </button>
  )
}

function isBlockCommandActive(
  context: DocumentContext | null,
  command: SourceCommandKind
): boolean {
  if (!context) return false
  if (command === 'setParagraph') return context.kind === 'paragraph'
  if (command === 'setBulletList') return context.kind === 'bulletList'
  if (command === 'setNumberedList') return context.kind === 'numberedList'
  if (command === 'setTermList') return context.kind === 'termList'
  if (!command.startsWith('setHeading')) return false
  return context.kind === 'heading' && context.headingLevel === Number(command.slice(10))
}

function blockStatus(
  kind: DocumentContext['kind'] | null,
  headingLevel: number | undefined
): string {
  if (kind === 'heading') return `H${headingLevel ?? 1}`
  if (kind === 'bulletList') return '•'
  if (kind === 'numberedList') return '1.'
  if (kind === 'termList') return '/'
  if (kind === 'raw') return '</>'
  if (kind === 'math') return '∑'
  if (kind === 'mixed') return '≡'
  return 'T'
}

function ToolbarButton({
  action,
  active,
  disabled,
  testId,
  label,
  shortcut,
  children,
  onPointerDown,
  onClick
}: {
  action: SelectionFormatCommand | 'setTextColor' | 'editTable' | 'editMermaid' |
    'shrinkSelection' | 'expandSelection' | 'editSource' | 'askAgent'
  active?: boolean
  disabled?: boolean
  testId?: string
  label: string
  shortcut?: string
  children: JSX.Element
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void
  onClick: () => void
}): JSX.Element {
  return (
    <button
      type="button"
      disabled={disabled}
      data-selection-action={action}
      data-active={active ? 'true' : undefined}
      aria-pressed={active}
      data-testid={testId}
      title={shortcut ? `${label} · ${shortcut}` : label}
      aria-label={label}
      onPointerDown={onPointerDown}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
