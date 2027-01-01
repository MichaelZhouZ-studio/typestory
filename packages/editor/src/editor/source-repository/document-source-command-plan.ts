import type { SourceCommandPlan } from '@tylina/document-intelligence'

import type { SourceSelection } from '../source-pane'

export function applySourceCommandEdits(
  source: string,
  plan: SourceCommandPlan
): string | null {
  const edits = [...plan.edits].sort(
    (left, right) => right.startOffset - left.startOffset
  )
  let nextSource = source
  let previousStart = source.length + 1
  for (const edit of edits) {
    if (
      !Number.isSafeInteger(edit.startOffset) ||
      !Number.isSafeInteger(edit.endOffset) ||
      edit.startOffset < 0 ||
      edit.endOffset < edit.startOffset ||
      edit.endOffset > source.length ||
      edit.endOffset > previousStart
    ) {
      return null
    }
    nextSource =
      nextSource.slice(0, edit.startOffset) +
      edit.replacement +
      nextSource.slice(edit.endOffset)
    previousStart = edit.startOffset
  }
  if (
    !Number.isSafeInteger(plan.selectionStartOffset) ||
    !Number.isSafeInteger(plan.selectionEndOffset) ||
    plan.selectionStartOffset < 0 ||
    plan.selectionEndOffset < plan.selectionStartOffset ||
    plan.selectionEndOffset > nextSource.length
  ) {
    return null
  }
  return nextSource
}

export function transformSelectionForSourceCommand(
  selection: SourceSelection,
  plan: SourceCommandPlan
): SourceSelection {
  // 包裹型纯函数语法命令（#text(...)[...] / #align(...)[...]）显式把选区放在
  // 内容括号 `[` 之后；采用该计划选区，使按钮态源码反查有确定上下文。
  // 底座 insert-menu 的相对偏移（如 #link URL 内选区）不走此分支，保留原映射。
  if (plan.edits.length === 1 && typeof plan.selectionStartOffset === 'number') {
    const edit = plan.edits[0]
    const start = plan.selectionStartOffset
    const end = plan.selectionEndOffset ?? start
    if (
      selection.start >= edit.startOffset &&
      selection.end <= edit.endOffset &&
      start > edit.startOffset &&
      end <= edit.startOffset + edit.replacement.length &&
      edit.replacement[start - edit.startOffset - 1] === '['
    ) {
      return { start, end }
    }
  }
  return {
    start: transformOffsetForSourceCommand(selection.start, plan),
    end: transformOffsetForSourceCommand(selection.end, plan)
  }
}

function transformOffsetForSourceCommand(
  offset: number,
  plan: SourceCommandPlan
): number {
  let delta = 0
  const edits = [...plan.edits].sort(
    (left, right) => left.startOffset - right.startOffset
  )
  for (const edit of edits) {
    if (offset < edit.startOffset) break
    if (offset < edit.endOffset) {
      return edit.startOffset + delta + Math.min(
        offset - edit.startOffset,
        edit.replacement.length
      )
    }
    delta += edit.replacement.length - (edit.endOffset - edit.startOffset)
  }
  return offset + delta
}
