/**
 * TypeStory 视图选项卡控件（BSL 1.1，v0.1.5 阶段一 · 「视图 → 显示」）。
 *
 * 只做「导航窗格」开关与大纲 / 页面缩略图切换：只发 TypeStoryRibbonCommand，
 * 由编辑面复用底座 DocumentsSidebar / SlidesSidebar 零件渲染，不新写大纲解析或缩略图。
 * 按钮态（aria-pressed）由 TypeStoryRibbonState.navigationPaneVisible / navigationPaneView 回显。
 */
import { useEffect, useState, type ReactElement } from 'react'
import type {
  TypeStoryNavigationPaneView,
  TypeStoryRibbonCommand,
  TypeStoryRibbonState
} from '@tylina/editor-host/typestory-ribbon'
import { LucideIcon, type LucideName } from './LucideIcon'

function execute(command: TypeStoryRibbonCommand): void {
  if (typeof window === 'undefined') return
  window.tylina?.typestoryRibbon?.execute(command)
}

const NAVIGATION_VIEWS: { value: TypeStoryNavigationPaneView; label: string; icon: LucideName }[] = [
  { value: 'outline', label: '大纲', icon: 'list-tree' },
  { value: 'thumbnails', label: '页面缩略图', icon: 'book-text' }
]

export function RibbonViewControls({ group }: { group: string }): ReactElement | null {
  const [state, setState] = useState<TypeStoryRibbonState | null>(null)

  useEffect(() => {
    const ribbon = window.tylina?.typestoryRibbon
    if (!ribbon) return
    return ribbon.onState((next) => setState(next))
  }, [])

  if (group !== '显示') return null
  const visible = state?.navigationPaneVisible === true
  const view = state?.navigationPaneView ?? 'outline'

  return (
    <div className="tsRibbonControls" data-testid="ts-group-controls-显示">
      <div className="tsRibbonRow">
        <button
          type="button"
          className="tsRibbonControl tsRibbonToggle"
          data-testid="ts-cmd-toggle-navigation-pane"
          title="导航窗格"
          aria-label="导航窗格"
          aria-pressed={visible}
          onClick={() => execute({ kind: 'toggleNavigationPane' })}
        >
          <LucideIcon name="list-tree" size={15} />
        </button>
        {NAVIGATION_VIEWS.map((option) => (
          <button
            key={option.value}
            type="button"
            className="tsRibbonControl tsRibbonTextToggle"
            data-testid={`ts-cmd-nav-view-${option.value}`}
            data-command="setNavigationPaneView"
            data-value={option.value}
            title={option.label}
            aria-label={option.label}
            aria-pressed={view === option.value}
            onClick={() => execute({ kind: 'setNavigationPaneView', value: option.value })}
          >
            <LucideIcon name={option.icon} size={15} />
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
