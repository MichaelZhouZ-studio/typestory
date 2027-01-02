/**
 * TypeStory 功能图标入口（BSL 1.1）。
 * 全产品只用 Lucide (ISC) 一套图标，24×24 网格，统一 stroke-width 1.75。
 * 品牌图标为自有原创资产，不走此入口。
 */
import type { ReactElement } from 'react'
import bold from '../assets/icons/lucide/bold.svg?raw'
import check from '../assets/icons/lucide/check.svg?raw'
import chevronDown from '../assets/icons/lucide/chevron-down.svg?raw'
import highlighter from '../assets/icons/lucide/highlighter.svg?raw'
import indent from '../assets/icons/lucide/indent.svg?raw'
import indentDecrease from '../assets/icons/lucide/indent-decrease.svg?raw'
import indentIncrease from '../assets/icons/lucide/indent-increase.svg?raw'
import italic from '../assets/icons/lucide/italic.svg?raw'
import list from '../assets/icons/lucide/list.svg?raw'
import listOrdered from '../assets/icons/lucide/list-ordered.svg?raw'
import minus from '../assets/icons/lucide/minus.svg?raw'
import monitor from '../assets/icons/lucide/monitor.svg?raw'
import moon from '../assets/icons/lucide/moon.svg?raw'
import outdent from '../assets/icons/lucide/outdent.svg?raw'
import paintbrush from '../assets/icons/lucide/paintbrush.svg?raw'
import palette from '../assets/icons/lucide/palette.svg?raw'
import plus from '../assets/icons/lucide/plus.svg?raw'
import redo2 from '../assets/icons/lucide/redo-2.svg?raw'
import strikethrough from '../assets/icons/lucide/strikethrough.svg?raw'
import subscript from '../assets/icons/lucide/subscript.svg?raw'
import sun from '../assets/icons/lucide/sun.svg?raw'
import superscript from '../assets/icons/lucide/superscript.svg?raw'
import typeIcon from '../assets/icons/lucide/type.svg?raw'
import underline from '../assets/icons/lucide/underline.svg?raw'
import undo2 from '../assets/icons/lucide/undo-2.svg?raw'
import x from '../assets/icons/lucide/x.svg?raw'
import alignCenter from '../assets/icons/lucide/align-center.svg?raw'
import alignJustify from '../assets/icons/lucide/align-justify.svg?raw'
import alignLeft from '../assets/icons/lucide/align-left.svg?raw'
import alignRight from '../assets/icons/lucide/align-right.svg?raw'
import heading1 from '../assets/icons/lucide/heading-1.svg?raw'
import heading2 from '../assets/icons/lucide/heading-2.svg?raw'
import heading3 from '../assets/icons/lucide/heading-3.svg?raw'
import baseline from '../assets/icons/lucide/baseline.svg?raw'
import table from '../assets/icons/lucide/table.svg?raw'
import image from '../assets/icons/lucide/image.svg?raw'
import link from '../assets/icons/lucide/link.svg?raw'
import sigma from '../assets/icons/lucide/sigma.svg?raw'
import listTree from '../assets/icons/lucide/list-tree.svg?raw'
import bookText from '../assets/icons/lucide/book-text.svg?raw'
import quote from '../assets/icons/lucide/quote.svg?raw'
import copy from '../assets/icons/lucide/copy.svg?raw'
import scissors from '../assets/icons/lucide/scissors.svg?raw'
import clipboardPaste from '../assets/icons/lucide/clipboard-paste.svg?raw'

export const LUCIDE_SVGS = {
  bold, check, 'chevron-down': chevronDown, highlighter, indent,
  'indent-decrease': indentDecrease, 'indent-increase': indentIncrease, italic,
  list, 'list-ordered': listOrdered, minus, monitor, moon, outdent,
  paintbrush, palette, plus, 'redo-2': redo2, strikethrough, subscript,
  sun, superscript, type: typeIcon, underline, 'undo-2': undo2, x,
  'align-left': alignLeft, 'align-center': alignCenter,
  'align-right': alignRight, 'align-justify': alignJustify,
  'heading-1': heading1, 'heading-2': heading2, 'heading-3': heading3,
  baseline, table, image, link, sigma, 'list-tree': listTree, 'book-text': bookText, quote,
  copy, scissors, 'clipboard-paste': clipboardPaste
} as const

export type LucideName = keyof typeof LUCIDE_SVGS

export function LucideIcon({
  name,
  size = 16,
  className
}: {
  name: LucideName
  size?: number
  className?: string
}): ReactElement {
  const svg = LUCIDE_SVGS[name]
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg\b/, `<svg width="${size}" height="${size}" stroke-width="1.75" aria-hidden="true" focusable="false"`)
  return (
    <span
      className={className ? `tsIcon ${className}` : 'tsIcon'}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
