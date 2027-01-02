/** Word Backstage four pages plus Options (BSL 1.1, v0.1.6 step 2). */
import { useEffect, useState, type ReactElement } from 'react'
import brandMark from '../assets/brand/type-story-mark.svg?raw'
import type { TypeStoryMode, TypeStorySkin } from '../theme/appearance'
import { BackstageProperties, type TypkBackstageController } from './BackstageControls'
import { WordPlaceholderControl } from './WordPlaceholderControl'
import { WORD_CHROME_CONTROLS } from './word-chrome-spec'

export interface WordBackstageAppearance {
  skin: TypeStorySkin
  mode: TypeStoryMode
  setSkin(skin: TypeStorySkin): void
  setMode(mode: TypeStoryMode): void
}

type PageId = 'info' | 'save-as' | 'export' | 'change-type' | 'options'
const NAV_ITEMS: readonly { id: string; label: string; page?: PageId }[] = [
  { id: 'info', label: '信息', page: 'info' },
  { id: 'new', label: '新建' },
  { id: 'open', label: '打开' },
  { id: 'save', label: '保存' },
  { id: 'save-as', label: '另存为', page: 'save-as' },
  { id: 'print', label: '打印' },
  { id: 'export', label: '导出', page: 'export' },
  { id: 'account', label: '账户' },
  { id: 'options', label: '选项', page: 'options' }
]
const MODES: { id: TypeStoryMode; label: string }[] = [
  { id: 'system', label: '跟随系统' }, { id: 'light', label: '浅色' }, { id: 'dark', label: '深色' }
]
const SKINS: { id: TypeStorySkin; label: string }[] = [
  { id: 'paper', label: '纸页' }, { id: 'ink', label: '墨夜' }, { id: 'classic', label: '经典蓝' }
]

function chrome(id: string) {
  const control = WORD_CHROME_CONTROLS.find((entry) => entry.id === id)
  if (!control) throw new Error(`missing Backstage control spec: ${id}`)
  return control
}

function Placeholder({ id }: { id: string }): ReactElement {
  return <WordPlaceholderControl control={chrome(id)} />
}

export function WordBackstage({
  version,
  typk,
  appearance,
  onClose,
  onExport
}: {
  version: string
  typk: TypkBackstageController
  appearance: WordBackstageAppearance
  onClose(): void
  onExport(): void
}): ReactElement {
  const [page, setPage] = useState<PageId>('info')
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const documentName = typk.active?.packagePath.split(/[\\/]/).pop() ?? '未命名.typk'
  const renderPage = (): ReactElement => {
    if (page === 'options') {
      return (
        <section className="tsBackstagePage tsSettingsPage" data-testid="ts-settings-page" aria-label="选项">
          <header className="tsBackstagePageHeader"><h2>选项</h2><p>外观设置</p></header>
          <div className="tsSettingsGroup" role="group" aria-label="皮肤">
            <span className="tsSettingsLabel">皮肤</span>
            {SKINS.map((skin) => (
              <button key={skin.id} type="button" className="tsSettingsOption" data-testid={`ts-skin-${skin.id}`}
                data-owner="v0.1.6" aria-pressed={appearance.skin === skin.id} onClick={() => appearance.setSkin(skin.id)}>{skin.label}</button>
            ))}
          </div>
          <div className="tsSettingsGroup" role="group" aria-label="外观模式">
            <span className="tsSettingsLabel">外观模式</span>
            {MODES.map((mode) => (
              <button key={mode.id} type="button" className="tsSettingsOption" data-testid={`ts-mode-${mode.id}`}
                data-owner="v0.1.6" aria-pressed={appearance.mode === mode.id} onClick={() => appearance.setMode(mode.id)}>{mode.label}</button>
            ))}
          </div>
        </section>
      )
    }
    if (page === 'info') {
      return (
        <section className="tsBackstagePage" data-testid="ts-backstage-page-info" aria-label="信息">
          <header className="tsBackstagePageHeader"><h2>信息</h2><p>{documentName}</p></header>
          <div className="tsBackstageInfoGrid">
            <div className="tsBackstageActionList">
              <BackstageProperties active={typk.active} />
              <Placeholder id="info-protect" />
              <Placeholder id="info-inspect" />
              <Placeholder id="info-history" />
              <Placeholder id="info-manage" />
            </div>
            <div className="tsBackstagePropertiesPanel" data-testid="ts-backstage-info-properties-panel">
              <h3>属性</h3>
              <p>{typk.active ? '文档信息来自当前 .typk 单文件。' : '尚未打开 .typk 单文件文档。'}</p>
            </div>
          </div>
        </section>
      )
    }
    if (page === 'save-as') {
      return (
        <section className="tsBackstagePage" data-testid="ts-backstage-page-save-as" aria-label="另存为">
          <header className="tsBackstagePageHeader"><h2>另存为</h2><p>保存为一个 .typk 单文件文档</p></header>
          <div className="tsBackstageColumns">
            <div className="tsBackstageActionList">
              <Placeholder id="save-as-recent" />
              <button type="button" className="tsBackstageSlot tsBackstageAction"
                data-testid="ts-backstage-action-save-as-locations" data-slot="save-as:locations" data-owner="v0.1.3"
                onClick={() => void typk.openTypk()}>
                <span className="tsBackstageSlotLabel">这台电脑</span><em>选择 .typk 单文件</em>
              </button>
              <Placeholder id="save-as-browse" />
            </div>
            <div className="tsBackstageSaveForm">
              <div className="tsBackstageField" data-testid="ts-backstage-action-save-as-file-name" data-owner="v0.1.3">
                <span>文件名</span><strong>{documentName}</strong>
              </div>
              <div className="tsBackstageField" data-testid="ts-backstage-action-save-as-file-type" data-owner="v0.1.3">
                <span>文件类型</span><strong>TypeStory 单文件文档 (.typk)</strong>
              </div>
              <button type="button" className="tsBackstagePrimary" data-testid="ts-backstage-action-save-as-save"
                data-slot="save-as:save" data-owner="v0.1.3" onClick={() => void typk.save()}>保存</button>
            </div>
          </div>
        </section>
      )
    }
    const exportList = (
      <div className="tsBackstageActionList">
        <button type="button" className={`tsBackstageSlot tsBackstageAction${page === 'export' ? ' tsBackstageActionSelected' : ''}`}
          data-testid="ts-backstage-action-export-create-pdf-xps" data-slot="export:create-pdf-xps" data-owner="v0.1.5"
          onClick={onExport}>
          <span className="tsBackstageSlotLabel">创建 PDF/XPS 文档</span><em>打开 PDF 导出对话框</em>
        </button>
        <button type="button" className={`tsBackstageSlot tsBackstageAction${page === 'change-type' ? ' tsBackstageActionSelected' : ''}`}
          data-testid="ts-backstage-action-export-change-file-type" data-owner="v0.1.6" onClick={() => setPage('change-type')}>
          <span className="tsBackstageSlotLabel">更改文件类型</span><em>查看可用类型</em>
        </button>
      </div>
    )
    if (page === 'export') {
      return (
        <section className="tsBackstagePage" data-testid="ts-backstage-page-export" aria-label="导出">
          <header className="tsBackstagePageHeader"><h2>导出</h2><p>创建 PDF 文档</p></header>
          <div className="tsBackstageColumns">
            {exportList}
            <div className="tsBackstageExportDetail">
              <h3>创建 PDF/XPS 文档</h3>
              <ul><li>保留布局、格式、字体和图像</li><li>内容不能轻易更改</li><li>本项目提供 PDF；XPS 不采用</li></ul>
              <button type="button" className="tsBackstagePrimary" data-testid="ts-backstage-export-create"
                data-owner="v0.1.5" onClick={onExport}>创建 PDF/XPS</button>
            </div>
          </div>
        </section>
      )
    }
    return (
      <section className="tsBackstagePage" data-testid="ts-backstage-page-change-type" aria-label="更改文件类型">
        <header className="tsBackstagePageHeader"><h2>更改文件类型</h2><p>当前仅支持 .typk 单文件文档</p></header>
        <div className="tsBackstageColumns">
          {exportList}
          <div className="tsBackstageTypeGrid">
            <button type="button" className="tsBackstageTypeCard tsBackstageAction"
              data-testid="ts-backstage-action-change-type-save-as" data-slot="change-type:save-as" data-owner="v0.1.3"
              onClick={() => void typk.saveAs()}>
              <span className="tsBackstageSlotLabel">TypeStory 单文件文档 (.typk)</span><em>另存为 .typk</em>
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div id="typestory-backstage" className="tsBackstage" role="dialog" aria-modal="true"
      aria-label="TypeStory Backstage" data-testid="typestory-backstage" onMouseDown={onClose}>
      <div className="tsBackstagePanel" onMouseDown={(event) => event.stopPropagation()}>
        <nav className="tsBackstageNav" aria-label="Backstage">
          <button type="button" className="tsBackstageBack" data-testid="ts-backstage-back" onClick={onClose} aria-label="返回文档">←</button>
          {NAV_ITEMS.map((item) => {
            if (item.id === 'open') {
              return <button key={item.id} type="button" className="tsBackstageItem tsBackstageActionNav" data-testid="ts-backstage-nav-open"
                data-owner="v0.1.3" onClick={() => void typk.openTypk()}>{item.label}<em>.typ / .typk</em></button>
            }
            if (item.id === 'save') {
              return <button key={item.id} type="button" className="tsBackstageItem tsBackstageActionNav" data-testid="ts-backstage-nav-save"
                data-owner="v0.1.3" onClick={() => void typk.save()}>{item.label}<em>写回同一文件</em></button>
            }
            if (item.page) {
              return <button key={item.id} type="button" className="tsBackstageItem tsBackstageActionNav" data-testid={`ts-backstage-nav-${item.id}`}
                data-owner={item.id === 'options' ? 'v0.1.6' : 'v0.1.3'} aria-current={page === item.page ? 'page' : undefined}
                onClick={() => setPage(item.page!)}>{item.label}</button>
            }
            return <div key={item.id} className="tsBackstageItem" aria-disabled="true" data-testid="ts-backstage-placeholder">{item.label}</div>
          })}
          <div className="tsBackstageNavSpacer" />
          <span className="tsBackstageVersion">TypeStory 叙页 · v{version}</span>
        </nav>
        <main className="tsBackstagePages" aria-label="Backstage 页面">{renderPage()}</main>
        <p className="tsBackstageHint" data-testid="ts-backstage-status">
          {typk.status || '打开支持 .typ 与 .typk；保存写回当前文件，内部工作目录对用户不可见。'}
        </p>
      </div>
    </div>
  )
}
