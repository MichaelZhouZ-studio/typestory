/**
 * TypeStory Word 式外壳（BSL 1.1，v0.1.6 重建轮）。
 * 七个固定选项卡只消费 --ts-* 语义 token；未点亮控件由规格源渲染为非交互占位。
 */
import { useEffect, useState, type ReactNode } from 'react'
import brandMark from '../assets/brand/type-story-mark.svg?raw'
import { useTypeStoryAppearance } from '../theme/appearance'
import '../theme/tokens.css'
import './shell.css'
import './word-shell.css'
import { LucideIcon } from './LucideIcon'
import { RibbonHomeControls } from './RibbonHomeControls'
import { RibbonPageControls } from './RibbonPageControls'
import { RibbonStructuredControls, hasStructuredControls } from './RibbonStructuredControls'
import { RibbonViewControls } from './RibbonViewControls'
import { RibbonV016Controls, hasV016Controls } from './RibbonV016Controls'
import { useTypkBackstage } from './BackstageControls'
import { WordBackstage } from './WordBackstage'
import { WordPlaceholderControl } from './WordPlaceholderControl'
import { WORD_PANEL_TABS, wordPanelPlaceholders } from './word-panel-spec'
import { WORD_CHROME_CONTROLS } from './word-chrome-spec'
import type { TypeStoryRibbonState } from '@tylina/editor-host/typestory-ribbon'

function chromeControl(id: string) {
  const control = WORD_CHROME_CONTROLS.find((entry) => entry.id === id)
  if (!control) throw new Error(`missing chrome control spec: ${id}`)
  return control
}

export function ShellSkeleton({ version, children }: { version: string; children: ReactNode }) {
  const [activeTab, setActiveTab] = useState('home')
  const [backstageOpen, setBackstageOpen] = useState(false)
  const [ribbonState, setRibbonState] = useState<TypeStoryRibbonState | null>(null)
  const appearance = useTypeStoryAppearance()
  const typk = useTypkBackstage()

  useEffect(() => {
    if (backstageOpen) void typk.refresh()
  }, [backstageOpen, typk.refresh])
  useEffect(() => window.tylina?.typestoryRibbon?.onState((next) => setRibbonState(next)), [])

  const active = WORD_PANEL_TABS.find((tab) => tab.id === activeTab) ?? WORD_PANEL_TABS[0]
  const documentName = typk.active?.packagePath.split(/[\\/]/).pop() ?? '未命名.typk'
  const tableContext = Boolean(ribbonState?.tableColumns)
  const statusControls = WORD_CHROME_CONTROLS.filter((control) => control.tab === 'status')

  const openExport = () => {
    setBackstageOpen(false)
    setActiveTab('home')
    window.tylina?.typestoryRibbon?.execute({ kind: 'openExportTool' })
  }

  return (
    <div
      className="tsShell"
      data-testid="typestory-shell"
      data-typestory-version={version}
      data-skin={appearance.skin}
      data-mode={appearance.mode}
    >
      <div className="tsTitlebar" data-testid="ts-titlebar">
        <span className="tsTitlebarBrand" aria-label="TypeStory 叙页"
          dangerouslySetInnerHTML={{ __html: brandMark.replace(/<!--[\s\S]*?-->/g, '') }} />
        <div className="tsQuickAccess" role="group" aria-label="快速访问">
          <button type="button" className="tsQuickButton" data-testid="ts-quick-save" aria-label="保存"
            onClick={() => void typk.save()}><LucideIcon name="clipboard-paste" size={15} /></button>
          <button type="button" className="tsQuickButton" data-testid="ts-quick-undo" aria-label="撤销"
            onClick={() => window.tylina?.editorCommands?.dispatchUndo()}><LucideIcon name="undo-2" size={15} /></button>
          <button type="button" className="tsQuickButton" data-testid="ts-quick-redo" aria-label="重做"
            onClick={() => window.tylina?.editorCommands?.dispatchRedo()}><LucideIcon name="redo-2" size={15} /></button>
        </div>
        <div className="tsDocumentTitle" data-testid="ts-document-title">
          <strong>{documentName}</strong><span>{typk.active?.dirty ? '有未保存更改' : '已保存'}</span>
        </div>
        <WordPlaceholderControl control={chromeControl('top-search')} />
        <span className="tsTitlebarProduct">TypeStory 叙页</span>
      </div>

      <header className="tsRibbon" data-testid="typestory-ribbon">
        <div className="tsRibbonTabs" role="tablist" aria-label="TypeStory Ribbon">
          <button type="button" role="tab" id="ts-tab-file" aria-selected={backstageOpen}
            aria-controls="typestory-backstage" data-testid="ts-tab-file" className="tsRibbonTab tsRibbonTabFile"
            onClick={() => setBackstageOpen(true)}>文件</button>
          {WORD_PANEL_TABS.map((tab) => (
            <button key={tab.id} type="button" role="tab" id={`ts-tab-${tab.id}`}
              aria-selected={!backstageOpen && activeTab === tab.id} aria-controls="ts-ribbon-body"
              data-testid={`ts-tab-${tab.id}`} className="tsRibbonTab"
              onClick={() => { setBackstageOpen(false); setActiveTab(tab.id) }}>{tab.label}</button>
          ))}
          {tableContext && (
            <div className="tsContextTabs" data-testid="ts-context-tabs">
              <span role="presentation" aria-disabled="true" data-testid="ts-context-tab-table-design">表设计</span>
              <span role="presentation" aria-disabled="true" data-testid="ts-context-tab-table-layout">表布局</span>
            </div>
          )}
        </div>
        <div id="ts-ribbon-body" className="tsRibbonBody" role="tabpanel" aria-labelledby={`ts-tab-${active.id}`}
          data-testid="ts-ribbon-body" data-active-tab={active.id}>
          {active.groups.map((group) => {
            const pageControls = active.id === 'layout' && (group === '页面设置' || group === '段落')
            const viewControls = active.id === 'view' && group === '显示'
            const structured = hasStructuredControls(active.id, group)
            const v016Controls = hasV016Controls(active.id, group)
            const placeholders = wordPanelPlaceholders(active.id, group)
            return (
              <section key={group} className="tsRibbonGroup" data-testid="ts-ribbon-group" aria-label={group}>
                <div className="tsRibbonGroupContent">
                  {active.id === 'home' ? <RibbonHomeControls group={group} /> : null}
                  {pageControls ? <RibbonPageControls group={group} /> : null}
                  {viewControls ? <RibbonViewControls group={group} /> : null}
                  {structured ? <RibbonStructuredControls tab={active.id} group={group} /> : null}
                  {v016Controls ? <RibbonV016Controls tab={active.id} group={group} /> : null}
                  {placeholders.length > 0 && (
                    <div className="tsWordPlaceholderRow" data-testid="ts-word-placeholder-row">
                      {placeholders.map((control) => <WordPlaceholderControl key={control.id} control={control} />)}
                    </div>
                  )}
                </div>
                <span className="tsRibbonGroupLabel">{group}</span>
              </section>
            )
          })}
        </div>
      </header>

      <div className="tsEditorHost" data-testid="typestory-editor-host">{children}</div>

      <footer className="tsStatusBar" data-testid="ts-status-bar" aria-label="状态栏">
        {ribbonState?.ribbonNotice ? (
          <span className="tsStatusNotice" role="status" data-testid="ts-ribbon-notice">
            {ribbonState.ribbonNotice}
          </span>
        ) : null}
        {statusControls.map((control) => <WordPlaceholderControl key={control.id} control={control} />)}
      </footer>

      {backstageOpen && (
        <WordBackstage version={version} typk={typk} appearance={appearance}
          onClose={() => setBackstageOpen(false)} onExport={openExport} />
      )}
    </div>
  )
}
