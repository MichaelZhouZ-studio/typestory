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
  type TypeStoryNavigationPaneView,
  type TypeStoryRibbonCommand
} from '@tylina/editor-host/typestory-ribbon'
import type { InsertMarkupCommand } from '@tylina/editor-host/editor-commands'
import {
  inspectTypstTextContext,
  preparePureSyntaxCommand,
  type TypeStoryPureCommand
} from '@tylina/editor-host/typestory-ribbon-syntax'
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
  outlineSidebarView
}: RibbonHookOptions): TypeStoryNavigationPaneState {
  // 导航窗格展开状态：视图 → 显示 → 导航窗格（v0.1.5 阶段一）。视图偏好走底座 outlineSidebarView。
  const [navigationPaneVisible, setNavigationPaneVisible] = useState(false)
  const navigationPaneVisibleRef = useRef(navigationPaneVisible)
  navigationPaneVisibleRef.current = navigationPaneVisible
  const outlineViewRef = useRef(outlineSidebarView.view)
  outlineViewRef.current = outlineSidebarView.view
  // 本机 FontBook：Tinymist getResources(/fonts) → normalizeFontResource（底座既有原子，唯一数据源）。
  const fontFamiliesRef = useRef<string[]>([])
  // 每个语言服务会话只扫描一次 FontBook；sourceEditorDocument 每次按键都会变化，不能作为触发条件。
  const fontScannedSessionRef = useRef<SourceEditorLanguageServiceSession | null>(null)
  const withFonts = <T extends { fontFamilies?: string[] }>(state: T): T => (
    fontFamiliesRef.current.length > 0 ? { ...state, fontFamilies: fontFamiliesRef.current } : state
  )
  // 按钮态 + 呈现态一起回送：字体族 + 导航窗格可见性 + 导航窗格视图（均由既有状态反查/回读）。
  const decorate = <T extends { fontFamilies?: string[] }>(state: T): T => withFonts({
    ...state,
    navigationPaneVisible: navigationPaneVisibleRef.current,
    navigationPaneView: outlineViewRef.current
  })

  const fontDocumentRef = useRef(sourceEditorDocument)
  fontDocumentRef.current = sourceEditorDocument

  useEffect(() => {
    if (!typestoryRibbon || !languageServiceSession) return
    if (fontScannedSessionRef.current === languageServiceSession) return
    let cancelled = false
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0
    const scan = (): void => {
      const document = fontDocumentRef.current
      if (!document) {
        retryTimer = setTimeout(scan, 400)
        return
      }
      fontScannedSessionRef.current = languageServiceSession
      // 直接走语言服务 client 的只读资源命令：不触发文档同步/重编译，空工作区也不会挂起。
      void languageServiceSession.client.executeCommand({
        command: 'tinymist.getResources',
        args: ['/fonts']
      }).then((resource) => {
        if (cancelled) return
        const names = normalizeFontResource(resource).map((family) => family.name).filter(Boolean)
        if (names.length === 0) throw new Error('empty FontBook')
        if (names.join('\n') === fontFamiliesRef.current.join('\n')) return
        fontFamiliesRef.current = names
        const state = editorStateRef.current
        const selection = currentSelection(state, editorSourceRuntimeRef.current.repository)
        typestoryRibbon.publishState(decorate(inspectTypstTextContext({
          source: selection?.source ?? '',
          startOffset: selection?.startOffset ?? 0,
          endOffset: selection?.endOffset ?? 0,
          revision: state.workspace.sourceRevision
        })))
      }).catch((error: unknown) => {
        if (cancelled) return
        fontScannedSessionRef.current = null
        attempts += 1
        // FontBook 暂不可用：下拉退回静态兜底表，稍后重试；不阻断编辑。
        if (attempts < 5) retryTimer = setTimeout(scan, 1000 * attempts)
      })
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
      typestoryRibbon.publishState(decorate(inspectTypstTextContext({
        source,
        startOffset,
        endOffset,
        revision: state.workspace.sourceRevision
      })))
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
      if (!documentIntelligence) return false
      const state = editorStateRef.current
      const repository = editorSourceRuntimeRef.current.repository
      const documentCommands = documentSourceCommandsRef.current
      if (!documentCommands || state.sourceComposition || state.documentNodeDragPreview) return false
      const selection = currentSelection(state, repository)
      if (!selection) return false
      let plan: SourceCommandPlan | null = null
      const baseMarkup: InsertMarkupCommand | undefined = command.kind === 'insertMath'
        ? (command.value === 'block' ? 'block-math' : command.value === 'inline' ? 'inline-math' : undefined)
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
      } else if (command.value !== undefined) {
        plan = preparePureSyntaxCommand({
          source: selection.source,
          startOffset: selection.startOffset,
          endOffset: selection.endOffset,
          kind: command.kind as TypeStoryPureCommand,
          value: command.value
        })
      }
      if (!plan) return false
      const snapshot = repository.getSnapshot()
      if (
        snapshot.sourceRevision !== selection.revision ||
        snapshot.files.get(selection.filePath)?.text.getText() !== selection.source
      ) return false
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
      ) return false
      // 每次 Ribbon 语法命令都是一次完整撤销步：连续两次命令（如先插图再改宽度）不合并进同一 Monaco undo 组。
      const appliedResult = documentCommands.applySourceCommandPlanPreservingSelection({
        expectedSource: selection.source,
        plan,
        historyGroup: 'finish'
      })
      const applied = appliedResult?.status === 'applied'
      if (applied) publish(plan)
      return applied
    }

    const dispose = typestoryRibbon.onApply((command) => {
      if (applyViewCommand(command)) return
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
    documentSourceCommandsRef
  ])

  // 导航窗格可见性 / 视图偏好变化时回送按钮态（按钮 aria-pressed 由 state 回显）。
  useEffect(() => {
    if (!typestoryRibbon) return
    const state = editorStateRef.current
    const selection = currentSelection(state, editorSourceRuntimeRef.current.repository)
    typestoryRibbon.publishState(decorate(inspectTypstTextContext({
      source: selection?.source ?? '',
      startOffset: selection?.startOffset ?? 0,
      endOffset: selection?.endOffset ?? 0,
      revision: state.workspace.sourceRevision
    })))
  }, [typestoryRibbon, navigationPaneVisible, outlineSidebarView.view, editorStateRef, editorSourceRuntimeRef])

  // 选区或源码变化时反查 Typst 语法，回送按钮态。
  useEffect(() => {
    if (!typestoryRibbon) return
    const repository = editorSourceRuntimeRef.current.repository
    const selection = currentSelection(editorState, repository)
    typestoryRibbon.publishState(decorate(inspectTypstTextContext({
      source: selection?.source ?? '',
      startOffset: selection?.startOffset ?? 0,
      endOffset: selection?.endOffset ?? 0,
      revision: editorState.workspace.sourceRevision
    })))
  }, [typestoryRibbon, editorState, editorSourceRuntimeRef])

  return {
    visible: navigationPaneVisible,
    view: outlineSidebarView.view
  }
}
