/**
 * TypeStory 自有代码（BSL 1.1，见仓库根 LICENSE）。
 *
 * 开始选项卡命令在编辑面侧的落点：AST 命令复用 executeSourceCommand，
 * TypeStory 纯函数语法命令经同一 SourceCommandPlan 校验/应用通路执行；
 * 按钮态从 Typst 源码反查后回送外壳，不维护第二份文档模型。
 */
import { useEffect, useRef, useState } from 'react'
import type { MutableRefObject, RefObject } from 'react'
import type { SourceCommandKind, SourceCommandPlan } from '@tylina/document-intelligence'
import type { TylinaApi } from '@tylina/editor-host/document-intelligence'
import {
  TYPESTORY_AST_COMMANDS,
  TYPESTORY_V016_COMMANDS,
  type TypeStoryNavigationPaneView,
  type TypeStoryRibbonCommand,
  type TypeStoryRibbonState,
  type TypeStoryV016Command
} from '@tylina/editor-host/typestory-ribbon'
import { alignTypeStoryFontFamilies } from '@tylina/editor-host/typestory-fonts'
import {
  inspectV016Context,
  prepareV016SyntaxCommand,
  resolveFontSizeStep
} from '@tylina/editor-host/typestory-ribbon-syntax-v016'
import type { InsertMarkupCommand } from '@tylina/editor-host/editor-commands'
import type { ContentImportApi } from '@tylina/editor-host/content-import'
import type { EditorPasteCommand } from '@tylina/editor-host/clipboard'
import {
  inspectTypstTextContext,
  preparePureSyntaxCommand,
  type TypeStoryPureCommand
} from '@tylina/editor-host/typestory-ribbon-syntax'
import { createWorkspaceProviderInput } from '../editor/state'
import { createInsertMenuEdit } from '../editor/insert-menu'
import type { EditorState } from '../editor/types'
import type { DocumentSourceCommands } from '../editor/source-repository/document-source-commands'
import type { MonacoWorkspaceSourceRepository } from '../editor/source-repository/monaco-workspace-source-repository'
import { executeSourceCommand } from '../editor/source-command'
import { createSourceSelectionForRange } from '../editor/source-pane'
import {
  validateDocumentSourceCommandCandidate
} from '../editor/source-repository/document-source-candidate'
import { projectWorkspaceSourceSnapshot } from '../editor/source-repository/editor-state-projection'
import { readActiveMonacoCommandSelection } from '../source-editor/monaco/active-editor-command'
import { normalizeFontResource } from '../fonts/model'
import type { SourceEditorDocument } from '../source-editor/model'
import type { SourceEditorLanguageServiceSession } from '../source-editor/language-service/session'

const AST_COMMAND_SET: ReadonlySet<string> = new Set(TYPESTORY_AST_COMMANDS)
const V016_COMMAND_SET: ReadonlySet<string> = new Set(TYPESTORY_V016_COMMANDS)

/**
 * 结构化元素里底座 `createInsertMenuEdit` 已有等价原子的命令：
 * 直接复用同一纯函数变换，不另写一套等价语法生成。
 */
const BASE_INSERT_MARKUP: Readonly<Record<string, InsertMarkupCommand>> = {
  insertLink: 'link',
  insertFootnote: 'footnote',
  insertReference: 'reference',
  insertLabel: 'label',
  insertToc: 'outline'
}

/** 导航窗格呈现状态（v0.1.5 阶段一）：可见性 + 大纲 / 页面缩略图视图偏好。 */
export interface TypeStoryNavigationPaneState {
  visible: boolean
  view: TypeStoryNavigationPaneView
}

interface RibbonHookOptions {
  typestoryRibbon: TylinaApi['typestoryRibbon'] | undefined
  documentIntelligence: TylinaApi['documentIntelligence'] | undefined
  editorState: EditorState
  editorStateRef: MutableRefObject<EditorState>
  editorSourceRuntimeRef: MutableRefObject<{ repository: MonacoWorkspaceSourceRepository }>
  documentSourceCommandsRef: RefObject<DocumentSourceCommands>
  languageServiceSession?: SourceEditorLanguageServiceSession | null
  sourceEditorDocument?: SourceEditorDocument
  /** 大纲 / 页面缩略图视图偏好（底座既有 `useOutlineSidebarViewPreference`，唯一偏好源）。 */
  outlineSidebarView: {
    view: TypeStoryNavigationPaneView
    setView(view: TypeStoryNavigationPaneView): void
  }
  /** 剪贴板控制器（底座既有原子，复制 / 剪切 / 粘贴按钮唯一落点，不另写第二套）。 */
  clipboard?: {
    paste(command: EditorPasteCommand): boolean
    copyDocumentSelection(): boolean
    cutDocumentSelection(): boolean
  }
  /** 主进程剪贴板读取（自有 MIME 的 Typst 源 / HTML / 纯文本，粘贴按钮用）。 */
  contentImport?: ContentImportApi
  /** 打开导出工具对话框（Backstage 导出槽位 → 既有 ExportToolModal，v0.1.5 阶段二点亮）。 */
  openExportTool?: () => void
  /** 打开底座既有查找面板（v0.1.6 步骤 3：查找按钮只呈现，不产生语法补丁）。 */
  openFind?: () => void
  /** 打开底座既有替换面板（替换经唯一 SourceCommandPlan 通路落语法补丁）。 */
  openReplace?: () => void
}

function currentSelection(
  state: EditorState,
  repository: MonacoWorkspaceSourceRepository
): { filePath: string; source: string; startOffset: number; endOffset: number; revision: number } | null {
  const activeMonaco = readActiveMonacoCommandSelection()
  if (
    activeMonaco &&
    (state.sourceLensPreview ||
      state.activeEditingSurface === 'source' ||
      state.activeEditingSurface === 'preamble')
  ) {
    return {
      filePath: activeMonaco.filePath ?? state.workspace.mainFilePath,
      source: activeMonaco.value,
      startOffset: activeMonaco.start,
      endOffset: activeMonaco.end,
      revision: state.workspace.sourceRevision
    }
  }
  const selectedRange = state.selectedSourceRange
  if (!selectedRange) return null
  const snapshot = repository.getSnapshot()
  const filePath = selectedRange.filePath
  const source = snapshot.files.get(filePath)?.text.getText()
  if (source === undefined) return null
  const selection = createSourceSelectionForRange({
    source,
    mainFilePath: state.workspace.mainFilePath,
    selectedSourceRange: selectedRange
  })
  if (!selection) return null
  return {
    filePath,
    source,
    startOffset: selection.start,
    endOffset: selection.end,
    revision: snapshot.sourceRevision
  }
}

export function useTypeStoryRibbon({
  typestoryRibbon,
  documentIntelligence,
  editorState,
  editorStateRef,
  editorSourceRuntimeRef,
  documentSourceCommandsRef,
  languageServiceSession,
  sourceEditorDocument,
  outlineSidebarView,
  clipboard,
  contentImport,
  openExportTool,
  openFind,
  openReplace
}: RibbonHookOptions): TypeStoryNavigationPaneState {
  // 导航窗格展开状态：视图 → 显示 → 导航窗格（v0.1.5 阶段一）。视图偏好走底座 outlineSidebarView。
  const [navigationPaneVisible, setNavigationPaneVisible] = useState(false)
  const navigationPaneVisibleRef = useRef(navigationPaneVisible)
  navigationPaneVisibleRef.current = navigationPaneVisible
  const outlineViewRef = useRef(outlineSidebarView.view)
  outlineViewRef.current = outlineSidebarView.view
  // 本机字体：每次语言服务会话重新扫描系统字体目录，再与 Tinymist FontBook 精确对齐。
  // 不缓存跨会话结果、不使用静态兜底表；失败时发布「字体服务不可用」。
  const fontFamiliesRef = useRef<string[]>([])
  const fontServiceStatusRef = useRef<'ready' | 'unavailable'>('unavailable')
  const fontNoticeRef = useRef('')
  const fontScanRef = useRef({ files: 0, directories: 0 })
  const fontScannedSessionRef = useRef<SourceEditorLanguageServiceSession | null>(null)
  // 最近一次命令的中文提示：拒绝写补丁时说明原因，成功后清空。
  const ribbonNoticeRef = useRef('')
  const withFonts = <T extends { fontFamilies?: string[] }>(state: T): T => ({
    ...state,
    fontFamilies: fontFamiliesRef.current,
    fontServiceStatus: fontServiceStatusRef.current,
    fontNotice: fontNoticeRef.current,
    fontScanFiles: fontScanRef.current.files,
    fontScanDirectories: fontScanRef.current.directories
  })
  // 按钮态 + 呈现态一起回送：字体族 + 导航窗格可见性/视图 + 撤销栈可用性
  // （canUndo/canRedo 由仓库从 Monaco undo-redo service 反查，撤销栈显式化）。
  const decorate = <T extends { fontFamilies?: string[] }>(state: T): T => {
    const filePath = editorStateRef.current.workspace.mainFilePath
    let canUndo: boolean | undefined
    let canRedo: boolean | undefined
    try {
      const repository = editorSourceRuntimeRef.current.repository
      canUndo = filePath ? repository.canUndo(filePath) : undefined
      canRedo = filePath ? repository.canRedo(filePath) : undefined
    } catch {
      // Monaco 服务尚未就绪（冷启动极早期）：按钮回退为始终可用。
    }
    return withFonts({
      ...state,
      navigationPaneVisible: navigationPaneVisibleRef.current,
      navigationPaneView: outlineViewRef.current,
      canUndo,
      canRedo
    })
  }

  /** 按钮态 = 既有文本/结构化反查 + v0.1.6 步骤 3 反查 + 命令提示；仍只读 Typst 源码。 */
  const inspect = (
    source: string,
    startOffset: number,
    endOffset: number,
    revision: number
  ): TypeStoryRibbonState =>
    (() => {
      const base = inspectTypstTextContext({ source, startOffset, endOffset, revision })
      const v016 = inspectV016Context(source, startOffset, endOffset)
      return decorate({
        ...base,
        ...v016,
        activeCommands: [...base.activeCommands, ...v016.activeCommands],
        ribbonNotice: ribbonNoticeRef.current
      })
    })()

  const fontDocumentRef = useRef(sourceEditorDocument)
  fontDocumentRef.current = sourceEditorDocument

  useEffect(() => {
    if (!typestoryRibbon || !languageServiceSession) return
    if (fontScannedSessionRef.current === languageServiceSession) return
    let cancelled = false
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0
    const publishFontState = (): void => {
      const state = editorStateRef.current
      const selection = currentSelection(state, editorSourceRuntimeRef.current.repository)
      typestoryRibbon.publishState(inspect(
        selection?.source ?? '',
        selection?.startOffset ?? 0,
        selection?.endOffset ?? 0,
        state.workspace.sourceRevision
      ))
    }
    const scan = (): void => {
      const document = fontDocumentRef.current
      if (!document) {
        retryTimer = setTimeout(scan, 400)
        return
      }
      void (async () => {
        try {
          const fontApi = window.tylina?.typestoryFonts
          if (!fontApi) throw new Error('字体服务不可用')
          const [system, resource] = await Promise.all([
            fontApi.scan(),
            // 只读资源命令：先等待 LSP initialize 完成，不触发文档同步 / 重编译。
            languageServiceSession.executeInitializedCommand({
              workspace: createWorkspaceProviderInput(editorStateRef.current.workspace),
              command: 'tinymist.getResources',
              args: ['/fonts']
            })
          ])
          if (cancelled) return
          if (!system.ok) throw new Error(system.error ?? '字体服务不可用')
          const compiler = normalizeFontResource(resource).map((family) => family.name).filter(Boolean)
          const names = alignTypeStoryFontFamilies(system.families, compiler)
          if (names.length === 0) throw new Error('系统字体与编译器 FontBook 没有可用交集')
          fontFamiliesRef.current = names
          fontServiceStatusRef.current = 'ready'
          fontNoticeRef.current = ''
          fontScanRef.current = { files: system.files, directories: system.directories.length }
          fontScannedSessionRef.current = languageServiceSession
          publishFontState()
        } catch {
          if (cancelled) return
          fontFamiliesRef.current = []
          fontServiceStatusRef.current = 'unavailable'
          fontNoticeRef.current = '字体服务不可用'
          fontScanRef.current = { files: 0, directories: 0 }
          fontScannedSessionRef.current = null
          attempts += 1
          publishFontState()
          // 仅重试当前会话；失败状态始终明确可见，绝不回退静态五项。
          if (attempts < 5) retryTimer = setTimeout(scan, 1000 * attempts)
        }
      })()
    }
    scan()
    return () => {
      cancelled = true
      if (retryTimer) clearTimeout(retryTimer)
    }
  }, [typestoryRibbon, languageServiceSession, editorStateRef, editorSourceRuntimeRef])
  useEffect(() => {
    if (!typestoryRibbon) return

    const publish = (plan?: SourceCommandPlan): void => {
      const state = editorStateRef.current
      const repository = editorSourceRuntimeRef.current.repository
      const selection = currentSelection(state, repository)
      let source = selection?.source ?? ''
      let startOffset = selection?.startOffset ?? 0
      let endOffset = selection?.endOffset ?? 0
      if (plan && plan.edits.length > 0 && selection) {
        for (const edit of [...plan.edits].sort((left, right) => right.startOffset - left.startOffset)) {
          source = source.slice(0, edit.startOffset) + edit.replacement + source.slice(edit.endOffset)
        }
        startOffset = plan.selectionStartOffset
        endOffset = plan.selectionEndOffset
      }
      typestoryRibbon.publishState(inspect(source, startOffset, endOffset, state.workspace.sourceRevision))
    }

    // 视图呈现命令（导航窗格开关 / 大纲与页面缩略图切换）：不改源码、不产生语法补丁，只回送按钮态。
    const applyViewCommand = (command: TypeStoryRibbonCommand): boolean => {
      if (command.kind === 'toggleNavigationPane') {
        const next = !navigationPaneVisibleRef.current
        navigationPaneVisibleRef.current = next
        setNavigationPaneVisible(next)
        publish()
        return true
      }
      if (command.kind === 'setNavigationPaneView') {
        if (command.value !== 'outline' && command.value !== 'thumbnails') return true
        outlineViewRef.current = command.value
        outlineSidebarView.setView(command.value)
        publish()
        return true
      }
      return false
    }

    const applyPureSyntax = async (command: TypeStoryRibbonCommand): Promise<boolean> => {
      if (command.kind === 'setFontFamily') {
        const requested = command.value?.trim() ?? ''
        const available = fontFamiliesRef.current.some(
          (family) => family.toLocaleLowerCase() === requested.toLocaleLowerCase()
        )
        if (fontServiceStatusRef.current !== 'ready' || !available) {
          // 规范化 → 列表核对 → 拒绝写补丁：不存在的字体不进入源码、不污染 preamble / 撤销栈。
          fontNoticeRef.current = fontServiceStatusRef.current !== 'ready'
            ? '字体服务不可用'
            : `字体“${requested}”在当前电脑或编译器中不可用，未修改文档`
          publish()
          return false
        }
        fontNoticeRef.current = ''
      }
      if (!documentIntelligence) return false
      const state = editorStateRef.current
      const repository = editorSourceRuntimeRef.current.repository
      const documentCommands = documentSourceCommandsRef.current
      if (!documentCommands || state.sourceComposition || state.documentNodeDragPreview) return false
      const selection = currentSelection(state, repository)
      if (!selection) {
        // 没有真实选区 / 光标时不静默失败：如实提示，不写补丁、不污染撤销栈。
        ribbonNoticeRef.current = '命令未应用：编辑面没有可用的光标或选区，未修改文档'
        publish()
        return false
      }
      // 字号步进必须先有选区；到达边界时只提示、不写补丁、不污染撤销栈。
      if (command.kind === 'stepFontSize') {
        if (selection.endOffset <= selection.startOffset) {
          ribbonNoticeRef.current = '请先选中要调整字号的文字，未修改文档'
          publish()
          return false
        }
        const step = resolveFontSizeStep(
          selection.source,
          selection.startOffset,
          selection.endOffset,
          command.value ?? ''
        )
        if ('error' in step) {
          ribbonNoticeRef.current = step.error
          publish()
          return false
        }
      }
      let plan: SourceCommandPlan | null = null
      const baseMarkup: InsertMarkupCommand | undefined = command.kind === 'insertMath'
        ? (command.value === 'block' ? 'block-math' : command.value === 'inline' ? 'inline-math' : undefined)
        : command.kind === 'insertBreak' && command.value === 'page'
          ? 'page-break'
          : BASE_INSERT_MARKUP[command.kind]
      if (baseMarkup) {
        // 复用底座 insert-menu 原子（与原生插入菜单同一纯函数变换）。
        const edit = createInsertMenuEdit({
          command: baseMarkup,
          source: selection.source,
          start: selection.startOffset,
          end: selection.endOffset
        })
        plan = {
          edits: [{ startOffset: edit.start, endOffset: edit.end, replacement: edit.replacement }],
          selectionStartOffset: edit.selectionStart,
          selectionEndOffset: edit.selectionEnd
        }
      } else if (V016_COMMAND_SET.has(command.kind)) {
        plan = prepareV016SyntaxCommand({
          source: selection.source,
          startOffset: selection.startOffset,
          endOffset: selection.endOffset,
          kind: command.kind as TypeStoryV016Command,
          value: command.value ?? ''
        })
      } else if (command.value !== undefined) {
        plan = preparePureSyntaxCommand({
          source: selection.source,
          startOffset: selection.startOffset,
          endOffset: selection.endOffset,
          kind: command.kind as TypeStoryPureCommand,
          value: command.value
        })
      }
      if (!plan) {
        ribbonNoticeRef.current = '命令未应用：当前上下文或取值不合法，未修改文档'
        publish()
        return false
      }
      const snapshot = repository.getSnapshot()
      if (
        snapshot.sourceRevision !== selection.revision ||
        snapshot.files.get(selection.filePath)?.text.getText() !== selection.source
      ) {
        ribbonNoticeRef.current = '命令未应用：源码已变化，请重试，未修改文档'
        publish()
        return false
      }
      const candidate = await validateDocumentSourceCommandCandidate({
        provider: documentIntelligence,
        workspace: projectWorkspaceSourceSnapshot(state, snapshot).workspace,
        filePath: selection.filePath,
        expectedSource: selection.source,
        plan
      }).catch(() => null)
      const validatedSnapshot = repository.getSnapshot()
      if (
        !candidate ||
        validatedSnapshot.sourceRevision !== selection.revision ||
        validatedSnapshot.files.get(selection.filePath)?.text.getText() !== selection.source
      ) {
        // 候选未通过编译校验（如引用目标不可引用）时不静默失败，也不写补丁。
        ribbonNoticeRef.current = '命令未应用：生成的语法未通过编译校验，未修改文档'
        publish()
        return false
      }
      // 每次 Ribbon 语法命令都是一次完整撤销步：连续两次命令（如先插图再改宽度）不合并进同一 Monaco undo 组。
      const appliedResult = documentCommands.applySourceCommandPlanPreservingSelection({
        expectedSource: selection.source,
        plan,
        historyGroup: 'finish'
      })
      const applied = appliedResult?.status === 'applied'
      if (applied) {
        ribbonNoticeRef.current = ''
        publish(plan)
      } else {
        ribbonNoticeRef.current = '命令未应用：源码已变化或校验未通过，未修改文档'
        publish()
      }
      return applied
    }

    // 剪贴板命令（v0.1.5 阶段二）：只调底座剪贴板控制器原子——
    // 复制 / 剪切落系统剪贴板（自有 MIME 携带 Typst 源，外部应用拿到纯文本）；
    // 粘贴读主进程全负载后走 smart 模式：自有源 = Typst 语法补丁，外部纯文本 = 转义文本。
    const applyClipboardCommand = (command: TypeStoryRibbonCommand): boolean => {
      if (!clipboard) return true
      if (command.kind === 'copySelection') {
        clipboard.copyDocumentSelection()
        return true
      }
      if (command.kind === 'cutSelection') {
        clipboard.cutDocumentSelection()
        return true
      }
      if (command.kind === 'pasteClipboard') {
        void (async () => {
          try {
            const payload = await contentImport?.readClipboard()
            if (!payload || (!payload.plainText && !payload.html && !payload.typstSource)) return
            clipboard.paste({ mode: 'smart', payload })
          } catch {
            // 剪贴板不可读时不动作；Ctrl+V 原生粘贴事件通路不受影响。
          }
        })()
        return true
      }
      return false
    }

    const dispose = typestoryRibbon.onApply((command) => {
      if (applyViewCommand(command)) return
      if (applyClipboardCommand(command)) return
      if (command.kind === 'openExportTool') {
        // Backstage 导出槽位 → 既有导出对话框通路（对话框 / 进度 / 失败提示均在同一弹窗内）。
        openExportTool?.()
        return
      }
      // 查找 / 替换按钮只打开底座既有面板；替换本身经唯一 SourceCommandPlan 通路落补丁。
      if (command.kind === 'openFindPanel') {
        openFind?.()
        return
      }
      if (command.kind === 'openReplacePanel') {
        openReplace?.()
        return
      }
      if (command.kind === 'increaseIndent' || command.kind === 'decreaseIndent') {
        const state = editorStateRef.current
        const selection = currentSelection(state, editorSourceRuntimeRef.current.repository)
        const inList = selection
          ? inspectTypstTextContext({
              source: selection.source,
              startOffset: selection.startOffset,
              endOffset: selection.endOffset,
              revision: selection.revision
            }).listKind !== 'none'
          : false
        const astCommand = inList
          ? (command.kind === 'increaseIndent' ? 'indentList' : 'outdentList')
          : (command.kind === 'increaseIndent' ? 'indentLines' : 'outdentLines')
        void executeSourceCommand({
          api: documentIntelligence,
          command: astCommand,
          state,
          repository: editorSourceRuntimeRef.current.repository,
          documentCommands: documentSourceCommandsRef.current!
        }).then(() => publish())
        return
      }
      if (AST_COMMAND_SET.has(command.kind)) {
        void executeSourceCommand({
          api: documentIntelligence,
          command: command.kind as SourceCommandKind,
          value: command.value,
          state: editorStateRef.current,
          repository: editorSourceRuntimeRef.current.repository,
          documentCommands: documentSourceCommandsRef.current!
        }).then(() => publish())
        return
      }
      void applyPureSyntax(command)
    })

    publish()
    return dispose
  }, [
    typestoryRibbon,
    documentIntelligence,
    editorStateRef,
    editorSourceRuntimeRef,
    documentSourceCommandsRef,
    clipboard,
    contentImport,
    openExportTool,
    openFind,
    openReplace
  ])

  // 导航窗格可见性 / 视图偏好变化时回送按钮态（按钮 aria-pressed 由 state 回显）。
  useEffect(() => {
    if (!typestoryRibbon) return
    const state = editorStateRef.current
    const selection = currentSelection(state, editorSourceRuntimeRef.current.repository)
    typestoryRibbon.publishState(inspect(
      selection?.source ?? '',
      selection?.startOffset ?? 0,
      selection?.endOffset ?? 0,
      state.workspace.sourceRevision
    ))
  }, [typestoryRibbon, navigationPaneVisible, outlineSidebarView.view, editorStateRef, editorSourceRuntimeRef])

  // 选区或源码变化时反查 Typst 语法，回送按钮态。
  useEffect(() => {
    if (!typestoryRibbon) return
    const repository = editorSourceRuntimeRef.current.repository
    const selection = currentSelection(editorState, repository)
    typestoryRibbon.publishState(inspect(
      selection?.source ?? '',
      selection?.startOffset ?? 0,
      selection?.endOffset ?? 0,
      editorState.workspace.sourceRevision
    ))
  }, [typestoryRibbon, editorState, editorSourceRuntimeRef])

  return {
    visible: navigationPaneVisible,
    view: outlineSidebarView.view
  }
}
