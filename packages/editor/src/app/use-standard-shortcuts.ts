/**
 * TypeStory 标准键盘快捷键（BSL 1.1，v0.1.5 阶段一 · 全局命令绑定，不新增按钮）。
 *
 * Word 常用键位在这里统一绑定，全部只调用既有通路，不新建命令或第二套状态：
 * - Ctrl+S：保存（.typk 原子写回优先，无打开的单文件时回落到既有工作区保存）
 * - Ctrl+F：打开编辑面查找面板（底座 `useDocumentFind`，结果在编辑面高亮，不使用源码面板）
 * - Ctrl+B / Ctrl+I / Ctrl+U：复用 TypeStoryRibbonCommand 的 toggleStrong / toggleEmphasis / toggleUnderline
 * - Ctrl+Z / Ctrl+Y（Ctrl+Shift+Z）：编辑面未接管时的撤销 / 重做兜底（底座 editorCommands）
 *
 * 约定：编辑面已处理（defaultPrevented）的按键不重复接管；焦点在文本输入控件内时不接管
 * 除 Ctrl+S 以外的快捷键；焦点在编辑面内时撤销 / 重做交给编辑面自己处理，避免一步撤销两次。
 */
import { useEffect, useRef } from 'react'
import type { TypeStoryRibbonCommand } from '@tylina/editor-host/typestory-ribbon'

function isTextEditingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function isInsideEditorSurface(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return target.closest('.editorShell') !== null
}

export function useStandardShortcuts({
  openFind,
  openReplace,
  saveWorkspace
}: {
  openFind(): void
  /** Ctrl+H：打开编辑面查找替换面板（替换行展开，Word 范式）。 */
  openReplace(): void
  /** 无打开的单文件时的回落：既有工作区保存通路。 */
  saveWorkspace(): unknown
}): void {
  const handlersRef = useRef({ openFind, openReplace, saveWorkspace })
  handlersRef.current = { openFind, openReplace, saveWorkspace }

  const save = (): unknown => {
    // .typk 单文件原子写回优先（v0.1.3 保存原子），无打开的单文件时回落工作区保存。
    const packageApi = window.tylina?.typestoryPackage
    if (!packageApi) return handlersRef.current.saveWorkspace()
    return packageApi.save().catch(() => handlersRef.current.saveWorkspace())
  }

  useEffect(() => {
    // 捕获阶段监听：编辑面文本输入桥的 onKeyDown 会 stopPropagation，
    // 冒泡阶段监听收不到编辑面内的按键；捕获阶段在目标之前触发，不受影响。
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.isComposing) return
      const modifier = event.ctrlKey || event.metaKey
      if (!modifier || event.altKey) return
      const key = event.key.toLowerCase()
      if (key === 's' && !event.shiftKey) {
        event.preventDefault()
        void save()
        return
      }
      // Ctrl+F 按 Word 范式在编辑时同样可用（查找面板聚焦编辑面内容，不触碰源码面板）。
      if (key === 'f' && !event.shiftKey) {
        event.preventDefault()
        handlersRef.current.openFind()
        return
      }
      // Ctrl+H：查找替换（替换行展开，同一编辑面面板，不使用源码面板）。
      if (key === 'h' && !event.shiftKey) {
        event.preventDefault()
        handlersRef.current.openReplace()
        return
      }
      // b/i/u 与撤销/重做：编辑面自己已接管（内联样式快捷键与编辑历史），
      // 这里只做编辑面之外的兜底，避免同一次按键被两条通路各执行一次。
      if (isInsideEditorSurface(event.target) || isTextEditingTarget(event.target)) return
      if (key === 'b' || key === 'i' || key === 'u') {
        const kind: TypeStoryRibbonCommand['kind'] =
          key === 'b' ? 'toggleStrong' : key === 'i' ? 'toggleEmphasis' : 'toggleUnderline'
        event.preventDefault()
        window.tylina?.typestoryRibbon?.execute({ kind })
        return
      }
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault()
        window.tylina?.editorCommands?.dispatchUndo()
        return
      }
      if (key === 'y' || (key === 'z' && event.shiftKey)) {
        event.preventDefault()
        window.tylina?.editorCommands?.dispatchRedo()
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [])
}
