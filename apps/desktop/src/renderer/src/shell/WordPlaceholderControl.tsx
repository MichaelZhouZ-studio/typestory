/** Non-interactive Word panel placeholder (BSL 1.1, v0.1.6 step 2). */
import type { ReactElement } from 'react'
import { LucideIcon, type LucideName } from './LucideIcon'
import type { WordPanelControl } from './word-panel-spec'

const ICON_HINTS: readonly [RegExp, LucideName][] = [
  [/粘贴/, 'clipboard-paste'], [/剪切/, 'scissors'], [/复制/, 'copy'], [/撤销/, 'undo-2'], [/重做/, 'redo-2'],
  [/字体|文字|文本|样式/, 'type'], [/加粗/, 'bold'], [/斜体/, 'italic'], [/下划线/, 'underline'],
  [/删除线/, 'strikethrough'], [/高亮/, 'highlighter'], [/上标/, 'superscript'], [/下标/, 'subscript'],
  [/颜色|底纹/, 'palette'], [/列表|项目|编号/, 'list'], [/缩进/, 'indent-increase'], [/对齐/, 'align-left'],
  [/表格/, 'table'], [/图片|插图|截图/, 'image'], [/链接|书签|引用/, 'link'], [/公式/, 'sigma'],
  [/目录|大纲|索引/, 'list-tree'], [/脚注|书目|文献/, 'book-text'], [/题注|批注/, 'quote'],
  [/查找|搜索/, 'type'], [/页面|分页|页码|页眉|页脚/, 'baseline'], [/增加|新建/, 'plus'], [/减少|删除/, 'minus']
]

function iconFor(label: string): LucideName {
  return ICON_HINTS.find(([pattern]) => pattern.test(label))?.[1] ?? 'type'
}

export function WordPlaceholderControl({ control }: { control: WordPanelControl }): ReactElement {
  return (
    <div
      className={`tsWordControl tsWordControl-${control.kind}`}
      data-testid={`ts-word-control-${control.id}`}
      data-owner="v0.1.6-step3"
      data-status={control.status}
      data-control-kind={control.kind}
      aria-disabled="true"
      aria-label={`${control.label}（${control.status}）`}
    >
      <span className="tsWordControlIcon" aria-hidden="true">
        <LucideIcon name={iconFor(control.label)} size={control.kind === 'large' ? 28 : 16} />
      </span>
      <span className="tsWordControlLabel">{control.label}</span>
      {(control.kind === 'dropdown' || control.kind === 'field') && (
        <span className="tsWordControlChevron" aria-hidden="true">⌄</span>
      )}
    </div>
  )
}
