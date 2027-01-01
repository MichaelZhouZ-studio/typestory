/**
 * TypeStory 页面级能力面控件（v0.1.3 阶段二，BSL 1.1）。
 * 只消费 `TypeStoryRibbonCommand` → 唯一纯函数语法补丁通路；
 * 按钮态由 `inspectTypstTextContext` 从前导源码反查，不引入第二模型。
 */
import { useEffect, useState, type ReactElement } from 'react'
import type { TypeStoryPageCommand, TypeStoryRibbonState } from '@tylina/editor-host/typestory-ribbon'

const PAGE_MARGIN_OPTIONS = [
  { value: '14pt', label: '窄 (14pt)' },
  { value: '24pt', label: '适中 (24pt)' },
  { value: '36pt', label: '宽 (36pt)' }
]
const PAGE_LAYOUT_OPTIONS = [
  { value: 'a4', label: 'A4 纵向' },
  { value: 'a4-landscape', label: 'A4 横向' },
  { value: 'us-letter', label: 'Letter' }
]

function execute(kind: TypeStoryPageCommand, value?: string): void {
  window.tylina?.typestoryRibbon?.execute(value === undefined ? { kind } : { kind, value })
}

export function RibbonPageControls({ group }: { group: string }): ReactElement | null {
  const [state, setState] = useState<TypeStoryRibbonState | null>(null)
  const [files, setFiles] = useState<string[]>([])
  const [margin, setMargin] = useState('')
  const [layout, setLayout] = useState('')
  const [title, setTitle] = useState('')

  useEffect(() => {
    return window.tylina?.typestoryRibbon?.onState((next) => {
      setState(next)
      // 仅在源码反查到明确取值时同步，避免发布竞态覆盖刚做出的选择。
      if (next.pageMargin) setMargin(next.pageMargin)
      if (next.pageLayout) setLayout(next.pageLayout)
      if (next.documentTitle) setTitle(next.documentTitle)
    })
  }, [])
  useEffect(() => {
    let active = true
    void window.tylina?.typestoryPackage?.listFiles()
      .then((list) => {
        if (active) setFiles(list.filter((file) => !file.startsWith('.typestory/') && !file.startsWith('fonts/')))
      })
      .catch(() => undefined)
    return () => { active = false }
  }, [state?.revision])

  if (group === '页面设置') {
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-页面设置">
        <div className="tsRibbonRow">
          <label className="tsRibbonField">
            <span>页边距</span>
            <select data-atom="typestory-select" data-testid="ts-cmd-page-margin" data-state-value={state?.pageMargin ?? ''}
              value={margin}
              onChange={(event) => { setMargin(event.target.value); execute('setPageMargin', event.target.value) }}>
              <option value="">选择页边距</option>
              {PAGE_MARGIN_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="tsRibbonField">
            <span>页面布局</span>
            <select data-atom="typestory-select" data-testid="ts-cmd-page-layout" data-state-value={state?.pageLayout ?? ''}
              value={layout}
              onChange={(event) => { setLayout(event.target.value); execute('setPageLayout', event.target.value) }}>
              <option value="">选择纸张</option>
              {PAGE_LAYOUT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="tsRibbonField">
            <span>文档标题</span>
            <input type="text" data-atom="typestory-input" data-testid="ts-cmd-doc-title" data-state-value={state?.documentTitle ?? ''}
              value={title} placeholder="文档标题" maxLength={200}
              onChange={(event) => { setTitle(event.target.value); execute('setDocumentTitle', event.target.value) }} />
          </label>
        </div>
      </div>
    )
  }

  if (group === '段落布局') {
    const includeFiles = files.length > 0 ? files : ['main.typ']
    return (
      <div className="tsRibbonControls" data-testid="ts-group-controls-段落布局">
        <div className="tsRibbonRow">
          <label className="tsRibbonField">
            <span>包含源文件</span>
            <select data-atom="typestory-select" data-testid="ts-cmd-insert-include" value=""
              onChange={(event) => { if (event.target.value) execute('insertInclude', event.target.value) }}>
              <option value="">#include 源文件…</option>
              {includeFiles.map((file) => <option key={file} value={file}>{file}</option>)}
            </select>
          </label>
          <label className="tsRibbonField">
            <span>切换文件</span>
            <select data-atom="typestory-select" data-testid="ts-cmd-switch-file" value=""
              onChange={(event) => {
                if (!event.target.value) return
                window.dispatchEvent(new CustomEvent('typestory:open-internal-file', {
                  detail: { path: event.target.value }
                }))
              }}>
              <option value="">打开同文档其他文件…</option>
              {includeFiles.map((file) => <option key={file} value={file}>{file}</option>)}
            </select>
          </label>
        </div>
      </div>
    )
  }
  return null
}
