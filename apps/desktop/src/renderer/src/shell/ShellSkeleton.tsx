/**
 * TypeStory 自有代码（BSL 1.1，见仓库根 LICENSE）。
 *
 * Word 式 Ribbon / Backstage 外壳骨架（v0.1.0）。
 * 本轮只冻结“选项卡怎么分、控件怎么排”的外壳：选项卡可切换，分组只有占位标题，
 * 不填充任何功能按钮。按能力面长出来的按钮从 v0.1.1 起再接入。
 */
import { useEffect, useState, type ReactNode } from 'react'
import './shell.css'

interface RibbonTab {
  id: string
  label: string
  groups: string[]
}

const RIBBON_TABS: RibbonTab[] = [
  { id: 'home', label: '开始', groups: ['剪贴板', '字体', '段落', '样式'] },
  { id: 'insert', label: '插入', groups: ['页面', '表格', '插图', '符号'] },
  { id: 'layout', label: '布局', groups: ['页面设置', '段落布局'] },
  { id: 'references', label: '引用', groups: ['目录', '文献', '交叉引用'] },
  { id: 'review', label: '审阅', groups: ['批注', '修订'] },
  { id: 'view', label: '视图', groups: ['视图模式', '显示'] }
]

const BACKSTAGE_ITEMS = ['信息', '新建', '打开', '保存', '另存为', '打印', '导出', '账户', '选项']

export function ShellSkeleton({
  version,
  children
}: {
  version: string
  children: ReactNode
}) {
  const [activeTab, setActiveTab] = useState('home')
  const [backstageOpen, setBackstageOpen] = useState(false)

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
          <span className="tsRibbonBrand" aria-hidden="true">
            TypeStory <em>叙页</em>
          </span>
        </div>
        <div
          id="ts-ribbon-body"
          className="tsRibbonBody"
          role="tabpanel"
          aria-labelledby={`ts-tab-${active.id}`}
          data-testid="ts-ribbon-body"
          data-active-tab={active.id}
        >
          {active.groups.map((group) => (
            <section
              key={group}
              className="tsRibbonGroup"
              aria-disabled="true"
              data-testid="ts-ribbon-group-placeholder"
            >
              <span className="tsRibbonGroupLabel">{group}</span>
              <div className="tsRibbonGroupBlank" aria-hidden="true" />
            </section>
          ))}
          <p className="tsRibbonNote">
            外壳骨架 · v{version} · 功能区按钮待能力面接入（v0.1.1 起）
          </p>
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
              <h1>
                TypeStory <span>叙页</span>
              </h1>
              <p>版本 v{version} · Backstage 外壳骨架</p>
            </header>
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
            <p className="tsBackstageHint">
              本轮只冻结外壳：普通用户的打开与保存始终面向一个单文件文档（.typk，v0.1.3 落地）。
              这里不提供目录型工作区作为默认打开方式，也不填充功能按钮。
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
