/**
 * TypeStory 自有代码（BSL 1.1，见仓库根 LICENSE）。
 *
 * 开始选项卡命令在编辑面侧的落点：AST 命令复用 executeSourceCommand，
 * TypeStory 纯函数语法命令经同一 SourceCommandPlan 校验/应用通路执行；
 * 按钮态从 Typst 源码反查后回送外壳，不维护第二份文档模型。
 */
import { useEffect } from 'react'
import type { MutableRefObject, RefObject } from 'react'
import type { SourceCommandKind, SourceCommandPlan } from '@tylina/document-intelligence'
import type { TylinaApi } from '@tylina/editor-host/document-intelligence'
import {
  TYPESTORY_AST_COMMANDS,
  type TypeStoryRibbonCommand,
  type TypeStorySyntaxCommand
} from '@tylina/editor-host/typestory-ribbon'
import {
  inspectTypstTextContext,
  preparePureSyntaxCommand
} from '@tylina/editor-host/typestory-ribbon-syntax'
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

const AST_COMMAND_SET: ReadonlySet<string> = new Set(TYPESTORY_AST_COMMANDS)

interface RibbonHookOptions {
  typestoryRibbon: TylinaApi['typestoryRibbon'] | undefined
  documentIntelligence: TylinaApi['documentIntelligence'] | undefined
  editorState: EditorState
  editorStateRef: MutableRefObject<EditorState>
  editorSourceRuntimeRef: MutableRefObject<{ repository: MonacoWorkspaceSourceRepository }>
  documentSourceCommandsRef: RefObject<DocumentSourceCommands>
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
  documentSourceCommandsRef
}: RibbonHookOptions): void {
  useEffect(() => {
    if (!typestoryRibbon) return

    const publish = (plan?: SourceCommandPlan): void => {
      const state = editorStateRef.current
      const repository = editorSourceRuntimeRef.current.repository
      const selection = currentSelection(state, repository)
      if (!selection) return
      let source = selection.source
      let startOffset = selection.startOffset
      let endOffset = selection.endOffset
      if (plan && plan.edits.length > 0) {
        for (const edit of [...plan.edits].sort((left, right) => right.startOffset - left.startOffset)) {
          source = source.slice(0, edit.startOffset) + edit.replacement + source.slice(edit.endOffset)
        }
        startOffset = plan.selectionStartOffset
        endOffset = plan.selectionEndOffset
      }
      typestoryRibbon.publishState(inspectTypstTextContext({
        source,
        startOffset,
        endOffset,
        revision: state.workspace.sourceRevision
      }))
    }

    const applyPureSyntax = async (command: TypeStoryRibbonCommand): Promise<boolean> => {
      if (!documentIntelligence || command.value === undefined) return false
      const state = editorStateRef.current
      const repository = editorSourceRuntimeRef.current.repository
      const documentCommands = documentSourceCommandsRef.current
      if (!documentCommands || state.sourceComposition || state.documentNodeDragPreview) return false
      const selection = currentSelection(state, repository)
      if (!selection) return false
      const plan = preparePureSyntaxCommand({
        source: selection.source,
        startOffset: selection.startOffset,
        endOffset: selection.endOffset,
        kind: command.kind as TypeStorySyntaxCommand,
        value: command.value
      })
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
      const applied = documentCommands.applySourceCommandPlanPreservingSelection({
        expectedSource: selection.source,
        plan
      })?.status === 'applied'
      if (applied) publish(plan)
      return applied
    }

    const dispose = typestoryRibbon.onApply((command) => {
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

  // 选区或源码变化时反查 Typst 语法，回送按钮态。
  useEffect(() => {
    if (!typestoryRibbon) return
    const repository = editorSourceRuntimeRef.current.repository
    const selection = currentSelection(editorState, repository)
    typestoryRibbon.publishState(inspectTypstTextContext({
      source: selection?.source ?? '',
      startOffset: selection?.startOffset ?? 0,
      endOffset: selection?.endOffset ?? 0,
      revision: editorState.workspace.sourceRevision
    }))
  }, [typestoryRibbon, editorState, editorSourceRuntimeRef])
}
