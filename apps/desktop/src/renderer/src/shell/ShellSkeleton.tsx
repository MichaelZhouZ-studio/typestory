/**
 * TypeStory 自有代码（BSL 1.1，见仓库根 LICENSE）。
 *
 * Word 式 Ribbon / Backstage 外壳（v0.1.1 定皮轮；v0.1.2 加 classic 皮肤与 Backstage 四页位置骨架）。
 * 7 个选项卡名称与顺序保持冻结；外观只消费语义 token（--ts-*），
 * 不写色值、不新增第二套布局。阶段二文本段落按钮经 RibbonHomeControls 接入。
 */
import { useEffect, useState, type ReactNode } from 'react'
import brandMark from '../assets/brand/type-story-mark.svg?raw'
import { useTypeStoryAppearance, type TypeStoryMode, type TypeStorySkin } from '../theme/appearance'
import '../theme/tokens.css'
import './shell.css'
import { LucideIcon } from './LucideIcon'
import { RibbonHomeControls } from './RibbonHomeControls'
import { RibbonStructuredControls, hasStructuredControls } from './RibbonStructuredControls'

interface RibbonTab {
  id: string
  label: string
  groups: string[]
}

const RIBBON_TABS: RibbonTab[] = [
  { id: 'home', label: '开始', groups: ['剪贴板', '字体', '段落', '样式'] },
  { id: 'insert', label: '插入', groups: ['页面', '表格', '插图', '链接', '符号'] },
  { id: 'layout', label: '布局', groups: ['页面设置', '段落布局'] },
  { id: 'references', label: '引用', groups: ['目录', '文献', '交叉引用'] },
  { id: 'review', label: '审阅', groups: ['批注', '修订'] },
  { id: 'view', label: '视图', groups: ['视图模式', '显示'] }
]

const BACKSTAGE_ITEMS = ['信息', '新建', '打开', '保存', '另存为', '打印', '导出', '账户', '选项']

/**
 * Backstage 四页位置骨架（v0.1.2 P0-6）。
 * 位置只以「导航项 + 分组容器 + 空态说明 + 台账条目」表达：
 * 不渲染成可交互按钮、不弹「尚未实现」。归属轮次见 docs/backstage-slots.md。
 */
interface BackstageSlot {
  id: string
  label: string
  owner: string
}

interface BackstagePage {
  id: string
  title: string
  lead: string
  slots: BackstageSlot[]
}

const BACKSTAGE_PAGES: BackstagePage[] = [
  {
    id: 'info',
    title: '信息',
    lead: '文档级信息（只读展示位）',
    slots: [
      { id: 'properties', label: '属性', owner: 'v0.1.3' },
      { id: 'protect-document', label: '保护文档', owner: 'v0.1.8' },
      { id: 'inspect-document', label: '检查文档', owner: 'v0.1.8' },
      { id: 'version-history', label: '版本历史记录', owner: 'v0.2.x 特色线' },
      { id: 'manage-document', label: '管理文档', owner: 'v0.1.5' }
    ]
  },
  {
    id: 'save-as',
    title: '另存为',
    lead: '单文件写入位（.typk 容器，v0.1.3 点亮）',
    slots: [
      { id: 'locations', label: '位置', owner: 'v0.1.3' },
      { id: 'file-name', label: '文件名', owner: 'v0.1.3' },
      { id: 'file-type', label: '文件类型', owner: 'v0.1.3' },
      { id: 'save', label: '保存', owner: 'v0.1.3' }
    ]
  },
  {
    id: 'export',
    title: '导出',
    lead: '导出位（PDF 能力自 v0.1.0 保留，按钮态待点亮）',
    slots: [
      { id: 'create-pdf-xps', label: '创建 PDF/XPS 文档', owner: 'v0.1.2 可点亮 · v0.1.4 复核 XPS' },
      { id: 'change-file-type', label: '更改文件类型', owner: 'v0.1.6' }
    ]
  },
  {
    id: 'change-type',
    title: '更改文件类型',
    lead: '文件类型位（xps / odt / rtf / md / txt 等按判据归 v0.1.4 不能实现清单）',
    slots: [
      { id: 'document-types', label: '文档文件类型', owner: 'v0.1.6（Word 文档 *.docx）' },
      { id: 'other-types', label: '其他文件类型', owner: 'v0.1.4 不能实现清单' },
      { id: 'save-as', label: '另存为', owner: 'v0.1.3' }
    ]
  }
]

const MODES: { id: TypeStoryMode; label: string; icon: 'monitor' | 'sun' | 'moon' }[] = [
  { id: 'system', label: '跟随系统', icon: 'monitor' },
  { id: 'light', label: '浅色', icon: 'sun' },
  { id: 'dark', label: '深色', icon: 'moon' }
]
const SKINS: { id: TypeStorySkin; label: string }[] = [
  { id: 'paper', label: '纸页' },
  { id: 'ink', label: '墨夜' },
  { id: 'classic', label: '经典蓝' }
]

export function ShellSkeleton({
  version,
  children
}: {
  version: string
  children: ReactNode
}) {
  const [activeTab, setActiveTab] = useState('home')
  const [backstageOpen, setBackstageOpen] = useState(false)
  const appearance = useTypeStoryAppearance()

  useEffect(() => {
    if (!backstageOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setBackstageOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [backstageOpen])

  const active = RIBBON_TABS.find((tab) => tab.id === activeTab) ?? RIBBON_TABS[0]

  return (
    <div
      className="tsShell"
      data-testid="typestory-shell"
      data-typestory-version={version}
      data-skin={appearance.skin}
      data-mode={appearance.mode}
    >
      <header className="tsRibbon" data-testid="typestory-ribbon">
        <div className="tsRibbonTabs" role="tablist" aria-label="TypeStory Ribbon">
          <button
            type="button"
            role="tab"
            id="ts-tab-file"
            aria-selected={backstageOpen}
            aria-controls="typestory-backstage"
            data-testid="ts-tab-file"
            className="tsRibbonTab tsRibbonTabFile"
            onClick={() => setBackstageOpen(true)}
          >
            文件
          </button>
          {RIBBON_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`ts-tab-${tab.id}`}
              aria-selected={!backstageOpen && activeTab === tab.id}
              aria-controls="ts-ribbon-body"
              data-testid={`ts-tab-${tab.id}`}
              className="tsRibbonTab"
              onClick={() => {
                setBackstageOpen(false)
                setActiveTab(tab.id)
              }}
            >
              {tab.label}
            </button>
          ))}
          <div className="tsAppearance" aria-label="外观设置">
            <div className="tsSkinSwitch" role="group" aria-label="皮肤" data-testid="ts-skin-control">
              <LucideIcon name="palette" size={14} className="tsAppearanceIcon" />
              {SKINS.map((skin) => (
                <button
                  key={skin.id}
                  type="button"
                  className="tsAppearanceOption"
                  data-testid={`ts-skin-${skin.id}`}
                  aria-pressed={appearance.skin === skin.id}
                  onClick={() => appearance.setSkin(skin.id)}
                >
                  {skin.label}
                </button>
              ))}
            </div>
            <div className="tsModeSwitch" role="group" aria-label="模式" data-testid="ts-mode-control">
              {MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  className="tsAppearanceOption tsAppearanceMode"
                  data-testid={`ts-mode-${mode.id}`}
                  title={mode.label}
                  aria-label={mode.label}
                  aria-pressed={appearance.mode === mode.id}
                  onClick={() => appearance.setMode(mode.id)}
                >
                  <LucideIcon name={mode.icon} size={14} />
                </button>
              ))}
            </div>
            <span className="tsBrandMark" aria-label="TypeStory 叙页" dangerouslySetInnerHTML={{ __html: brandMark.replace(/<!--[\s\S]*?-->/g, '') }} />
          </div>
        </div>
        <div
          id="ts-ribbon-body"
          className="tsRibbonBody"
          role="tabpanel"
          aria-labelledby={`ts-tab-${active.id}`}
          data-testid="ts-ribbon-body"
          data-active-tab={active.id}
        >
          {active.groups.map((group) => {
            const functional = active.id === 'home' || hasStructuredControls(active.id, group)
            return (
              <section
                key={group}
                className="tsRibbonGroup"
                data-testid={functional ? 'ts-ribbon-group' : 'ts-ribbon-group-placeholder'}
                aria-label={group}
              >
                <span className="tsRibbonGroupLabel">{group}</span>
                {active.id === 'home' ? (
                  <RibbonHomeControls group={group} />
                ) : functional ? (
                  <RibbonStructuredControls tab={active.id} group={group} />
                ) : (
                  <div className="tsRibbonGroupBlank" aria-hidden="true" />
                )}
              </section>
            )
          })}
        </div>
      </header>

      <div className="tsEditorHost" data-testid="typestory-editor-host">
        {children}
      </div>

      {backstageOpen && (
        <div
          id="typestory-backstage"
          className="tsBackstage"
          role="dialog"
          aria-modal="true"
          aria-label="TypeStory Backstage"
          data-testid="typestory-backstage"
          onMouseDown={() => setBackstageOpen(false)}
        >
          <div className="tsBackstagePanel" onMouseDown={(event) => event.stopPropagation()}>
            <header className="tsBackstageHeader">
              <span className="tsBackstageBrand" aria-hidden="true" dangerouslySetInnerHTML={{ __html: brandMark.replace(/<!--[\s\S]*?-->/g, '') }} />
              <h1>
                TypeStory <span>叙页</span>
              </h1>
              <p>版本 v{version}</p>
            </header>
            <div className="tsBackstageBody">
              <nav className="tsBackstageNav" aria-label="Backstage">
                {BACKSTAGE_ITEMS.map((item) => (
                  <span
                    key={item}
                    className="tsBackstageItem"
                    aria-disabled="true"
                    data-testid="ts-backstage-placeholder"
                  >
                    {item}
                    <em>待接入</em>
                  </span>
                ))}
              </nav>
              <div className="tsBackstagePages" aria-label="Backstage 位置骨架">
                {BACKSTAGE_PAGES.map((page) => (
                  <section
                    key={page.id}
                    className="tsBackstagePage"
                    data-testid={`ts-backstage-page-${page.id}`}
                    aria-label={page.title}
                  >
                    <header className="tsBackstagePageHeader">
                      <h2>{page.title}</h2>
                      <p>{page.lead}</p>
                    </header>
                    <div className="tsBackstageSlots">
                      {page.slots.map((slot) => (
                        <div
                          key={`${page.id}-${slot.id}`}
                          className="tsBackstageSlot"
                          data-testid="ts-backstage-slot"
                          data-slot={`${page.id}:${slot.id}`}
                          data-owner={slot.owner}
                          aria-disabled="true"
                        >
                          <span className="tsBackstageSlotLabel">{slot.label}</span>
                          <span className="tsBackstageSlotOwner">{slot.owner}</span>
                          <span className="tsBackstageSlotState">空态 · 待接入</span>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
            <p className="tsBackstageHint">
              普通用户打开与保存始终面向一个单文件文档（.typk，v0.1.3 落地）：
              内部工作目录对用户不可见，这里不提供目录型工作区作为默认打开方式，也不放置任何可点击的占位按钮。
            </p>
            <button
              type="button"
              className="tsBackstageClose"
              data-testid="ts-backstage-close"
              onClick={() => setBackstageOpen(false)}
            >
              返回文档
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
