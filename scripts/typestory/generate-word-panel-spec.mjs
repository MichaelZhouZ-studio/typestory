#!/usr/bin/env node
/** Generate docs/word-panel-spec.md from the same data that renders the shell. */
import { build } from 'esbuild'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const outDir = join(repoRoot, 'e2e-artifacts', 'unit')
mkdirSync(outDir, { recursive: true })
const outfile = join(outDir, 'word-panel-spec.mjs')
await build({
  absWorkingDir: repoRoot,
  stdin: {
    contents: `export * from './apps/desktop/src/renderer/src/shell/word-panel-spec.ts'\nexport * from './apps/desktop/src/renderer/src/shell/word-chrome-spec.ts'`,
    resolveDir: repoRoot,
    sourcefile: 'word-panel-spec-entry.ts'
  },
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  logLevel: 'silent'
})
const spec = await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`)
const controls = [...spec.WORD_PANEL_CONTROLS, ...spec.WORD_CHROME_CONTROLS]
const escape = (value) => String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
const source = (key) => spec.WORD_SOURCES[key]
const location = (control) => control.tab === 'topbar' || control.tab === 'tabs' || control.tab === 'context' ||
  control.tab === 'backstage' || control.tab === 'status' || control.tab === 'context-menu'
  ? `${control.tab} · ${control.group}`
  : `${spec.WORD_PANEL_TABS.find((tab) => tab.id === control.tab)?.label ?? control.tab} · ${control.group}`

const comparison = [
  ['01', 'x0–1903 / y0–46', '标题栏与快速访问', '高 46；控件 24×24', '左右 12；控件 4', 'hover / pressed / selected / disabled', '`.tsTitlebar` / `.tsQuickAccess`', '仅保留 Word 范式元素；移除皮肤与模式快捷切换'],
  ['01', 'x0–1903 / y46–92', '选项卡行', '高 46；选项卡 56×32', '选项卡 4', '四态齐备', '`.tsRibbonTabs` / `.tsRibbonTab`', '固定文件 + 六个选项卡；第三方与红叉选项卡不渲染'],
  ['01', 'x0–1903 / y92–224', '开始 Ribbon', '高 132；大控件 48×76；小控件 24×24', '分组 12；组内 2–4', '四态齐备', '`.tsRibbonBody` / `.tsRibbonGroup`', '分组、分隔线、字阶与留白按截图；功能未点亮项为 aria-disabled 占位'],
  ['01', 'x10–120 / y98–218', '剪贴板', '大控件 + 24×24 小控件', '组内 4', '四态齐备', '`RibbonHomeControls` + `WordPlaceholderControl`', '粘贴为大控件；剪切 / 复制 / 撤销 / 重做 / 全选为小控件'],
  ['01', 'x120–566 / y98–218', '字体', 'Combobox 168×24；小控件 24×24', '行 4；列 2', '四态齐备', '`FontCombobox` / `.tsRibbonControl`', '搜索与选择合并为同一控件；无静态五项'],
  ['01', 'x566–930 / y98–218', '段落', '小控件 24×24；下拉 96×24', '行 4；列 2', '四态齐备', '`RibbonHomeControls` + 占位', '对齐、列表、缩进与间距保留；未接项只占位'],
  ['01', 'x930–1400 / y98–218', '样式', '样式下拉 160×24；标题按钮 24×24', '组内 6', '四态齐备', '`RibbonHomeControls`', '样式库位置与截图一致；不新增第二套样式模型'],
  ['02', 'x10–120 / y98–218', '页面', '大控件 48×76', '组内 4', '四态齐备', '`WordPlaceholderControl`', '封面 / 空白页 / 分页只占位'],
  ['02', 'x120–260 / y98–218', '表格', '大控件 48×76；小控件 24×24', '组内 4', '四态齐备', '`RibbonStructuredControls`', '表格入口保留；上下文选项卡只在真实表格出现'],
  ['02', 'x260–860 / y98–218', '插图', '大控件 48×76；字段 120×24', '组内 4', '四态齐备', '`RibbonStructuredControls` + 占位', '不采用 3D / SmartArt / 屏幕截图，不渲染假入口'],
  ['02', 'x860–1903 / y98–218', '链接 / 批注 / 页眉页脚 / 文本 / 符号', '大控件 48×76', '分组 12', '四态齐备', '`WordPlaceholderControl` / 既有结构化控件', '未接功能保持 aria-disabled；不弹「尚未实现」'],
  ['04', 'x10–470 / y98–218', '页面设置', '大控件 48×76；下拉 120×24', '组内 4', '四态齐备', '`RibbonPageControls` + 占位', '页边距 / 纸张 / 标题保留既有入口'],
  ['04', 'x470–870 / y98–218', '段落', '数值字段 72×24', '字段 8', '四态齐备', '`WordPlaceholderControl`', '不再使用调试态窄数值条；字段按 Word 段落组排布'],
  ['04', 'x870–1903 / y98–218', '排列', '大控件 48×76；小控件 24×24', '组内 4', '四态齐备', '`WordPlaceholderControl`', '环绕 / 层叠等保持待拍板，不接功能'],
  ['05', 'x10–1903 / y98–218', '引用六组', '大控件 48×76；小控件 24×24', '分组 12', '四态齐备', '`RibbonStructuredControls` + 占位', '目录 / 脚注 / 题注 / 交叉引用保留；文献与索引待拍板'],
  ['06', 'x10–1903 / y98–218', '审阅八组', '大控件 48×76；下拉 120×24', '分组 12', '四态齐备', '`WordPlaceholderControl`', '全部为占位；不声称批注 / 修订 / 保护已完成'],
  ['07', 'x10–1903 / y98–218', '视图六组', '大控件 48×76；小控件 24×24', '分组 12', '四态齐备', '`RibbonViewControls` + 占位', '导航窗格三控件保留；其余未接'],
  ['08', 'x0–184 / y56–1121', 'Backstage 导航', '宽 184；导航项高 44', '导航项 2', '四态齐备', '`.tsBackstageNav` / `.tsBackstageItem`', '九个导航项；已点亮项才可交互'],
  ['08', 'x184–1903 / y56–1121', '信息页', '主区 1719；两栏', '栏距 48', '四态齐备', '`.tsBackstagePage` / `.tsBackstageProperties`', '保护 / 检查 / 历史 / 管理为占位；属性只读点亮'],
  ['09', 'x184–1903 / y56–1121', '另存为页', '位置栏 390；内容栏 1329', '栏距 24', '四态齐备', '`.tsBackstageColumns`', '云端位置不采用；目录选择器不作默认路径'],
  ['10', 'x184–1903 / y56–1121', '导出页', '左列表 340；内容 1379', '栏距 24', '四态齐备', '`.tsBackstageColumns`', 'PDF 槽位点亮；XPS 明确不采用'],
  ['11', 'x184–1903 / y56–1121', '更改文件类型', '两列格式卡 420×64', '卡片 12', '四态齐备', '`.tsBackstageTypeGrid`', '除 .typk 另存为外均不采用，不渲染可交互假入口']
]

const lines = []
lines.push('# TypeStory v0.1.6 — Word 面板空架子与按钮交互规格')
lines.push('')
lines.push('> 本文件由 `scripts/typestory/generate-word-panel-spec.mjs` 从外壳同一规格源生成；修改界面控件时必须同步重新生成，不能手写第二份表。')
lines.push('> 规格源：`apps/desktop/src/renderer/src/shell/word-panel-spec.ts`、`word-chrome-spec.ts`。')
lines.push('> “一比一”以 §2 逐处对照表每行有落点为准；自动化只能证明结构、尺寸规则与四态 CSS 存在，像素级观感仍属 R2 人工验收。')
lines.push('')
lines.push('## 1. 空架子范围与状态口径')
lines.push('')
lines.push('- 七个固定选项卡：文件 / 开始 / 插入 / 布局 / 引用 / 审阅 / 视图；名称与顺序不变。')
lines.push('- 顶栏只保留快速访问、文档名与搜索位置；皮肤 / 模式快捷切换全部移入 Backstage「选项」。')
lines.push('- 表设计 / 表布局只在真实表格上下文出现、离表收起；未确认前不常驻、不接功能。')
lines.push('- 未点亮项用非交互元素 + `aria-disabled="true"` 表达；不渲染可点击假按钮，不弹「尚未实现」。')
lines.push('- `不采用` 项只在规格中保留来源与原因，不在外壳渲染；不新增选项卡、假按钮或第二套排版。')
lines.push('')
lines.push('## 2. 逐处对照表（截图编号 / 区域 / 控件 / 尺寸 / 间距 / 四态 / 落点 / 差异）')
lines.push('')
lines.push('| 截图编号 | 区域或坐标 | 控件 | 尺寸 | 间距 | 四态 | 本项目落点 | 差异说明 |')
lines.push('|---|---|---|---|---|---|---|---|')
for (const row of comparison) lines.push(`| ${row.map(escape).join(' | ')} |`)
lines.push('')
lines.push('## 3. 按钮与交互规格表')
lines.push('')
lines.push('| 按钮 ID | 位置（选项卡 · 分组） | 功能名 | Word 交互逻辑 | 出处（URL + 标题） | 对应原子 ID | 是否基础功能 | 状态 |')
lines.push('|---|---|---|---|---|---|---|---|')
for (const control of controls) {
  const cited = source(control.sourceKey)
  const status = control.command ? `${control.status}（${control.command}）` : control.status
  lines.push(`| \`${escape(control.id)}\` | ${escape(location(control))} | ${escape(control.label)} | ${escape(control.interaction)} | [${escape(cited.title)}](${cited.url}) | \`${escape(control.atomId)}\` | ${control.basic ? '是' : '否'} | ${escape(status)} |`)
}
lines.push('')
lines.push('## 4. 规格统计与点亮率')
lines.push('')
const basic = controls.filter((control) => control.basic)
const lit = basic.filter((control) => control.wiring === 'lit')
const wired = basic.filter((control) => control.wiring === 'wired')
const unlit = basic.filter((control) => !control.wiring)
const rate = ((lit.length / basic.length) * 100).toFixed(1)
lines.push(`- 规格条目：${controls.length}。`)
lines.push(`- 基础功能分母：${basic.length}（唯一分母，不得收窄）。`)
lines.push(`- 已点亮（按钮/对话框 → 语法补丁 → 真实渲染 → 源码反查 → 按钮态回显 → 可撤销）：${lit.length}。`)
lines.push(`- 已接通但不产生语法补丁（不计入分子）：${wired.length}。`)
lines.push(`- 未点亮基础功能：${unlit.length}。`)
lines.push(`- **真实点亮率：${lit.length} / ${basic.length} = ${rate}%**（目标 80%；未达如实报告，不收窄断言、不用假按钮凑数）。`)
lines.push(`- 外壳占位：${controls.filter((control) => control.status === '占位').length}。`)
lines.push(`- 不采用：${controls.filter((control) => control.status === '不采用').length}。`)
lines.push('')
lines.push('### 4.1 未点亮的基础功能与原因')
lines.push('')
lines.push('| 按钮 ID | 位置 | 功能名 | 未点亮原因 |')
lines.push('|---|---|---|---|')
for (const control of unlit) {
  lines.push(`| \`${escape(control.id)}\` | ${escape(location(control))} | ${escape(control.label)} | ${escape(control.interaction)} |`)
}
lines.push('')
lines.push('### 4.2 已接通但不计入点亮率')
lines.push('')
lines.push('| 按钮 ID | 位置 | 功能名 | 动作 |')
lines.push('|---|---|---|---|')
for (const control of wired) {
  lines.push(`| \`${escape(control.id)}\` | ${escape(location(control))} | ${escape(control.label)} | ${escape(control.command ?? '')} |`)
}
lines.push('')
lines.push('## 5. 三处 P0 落点')
lines.push('')
lines.push('- P0-2A 字体：`FontCombobox` 是唯一搜索 + 选择控件；`typestory-fonts/service.ts` 每次会话扫描系统字体目录并解析 family；`use-typestory-ribbon.ts` 与 Tinymist FontBook 取精确交集；失败显示「字体服务不可用」，无静态五项。')
lines.push('- P0-2B 顶栏：`ShellSkeleton.tsx` 不再渲染皮肤 / 模式快捷切换；Backstage「选项」打开设置面板，三皮肤 × 三模式在同一处可达。')
lines.push('- P0-2C UI：旧自建 Ribbon 外壳由 Word 规格数据与占位控件替换；逐处落点见 §2，功能假按钮数由门禁断言为 0。')
lines.push('')
lines.push('## 6. 来源登记')
lines.push('')
lines.push('| 来源键 | 标题 | URL |')
lines.push('|---|---|---|')
for (const [key, cited] of Object.entries(spec.WORD_SOURCES)) lines.push(`| \`${key}\` | ${escape(cited.title)} | ${cited.url} |`)
lines.push('')
lines.push('> 外部来源只登记交互规格与视觉思路；本轮不复制 Microsoft 图标 / 徽标 / 截图资产。许可清账与 NOTICE 合规化按任务书延后到单独一轮。')
writeFileSync(join(repoRoot, 'docs', 'word-panel-spec.md'), `${lines.join('\n')}\n`, 'utf8')
console.log(`[word-panel-spec] controls=${controls.length} basic=${basic.length} lit=${lit.length} wired=${wired.length} unlit=${unlit.length} rate=${rate}% placeholders=${controls.filter((control) => control.status === '占位').length}`)
