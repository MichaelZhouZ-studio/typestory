# TypeStory v0.1.6 — Word 面板空架子与按钮交互规格

> 本文件由 `scripts/typestory/generate-word-panel-spec.mjs` 从外壳同一规格源生成；修改界面控件时必须同步重新生成，不能手写第二份表。
> 规格源：`apps/desktop/src/renderer/src/shell/word-panel-spec.ts`、`word-chrome-spec.ts`。
> “一比一”以 §2 逐处对照表每行有落点为准；自动化只能证明结构、尺寸规则与四态 CSS 存在，像素级观感仍属 R2 人工验收。

## 1. 空架子范围与状态口径

- 七个固定选项卡：文件 / 开始 / 插入 / 布局 / 引用 / 审阅 / 视图；名称与顺序不变。
- 顶栏只保留快速访问、文档名与搜索位置；皮肤 / 模式快捷切换全部移入 Backstage「选项」。
- 表设计 / 表布局只在真实表格上下文出现、离表收起；未确认前不常驻、不接功能。
- 未点亮项用非交互元素 + `aria-disabled="true"` 表达；不渲染可点击假按钮，不弹「尚未实现」。
- `不采用` 项只在规格中保留来源与原因，不在外壳渲染；不新增选项卡、假按钮或第二套排版。

## 2. 逐处对照表（截图编号 / 区域 / 控件 / 尺寸 / 间距 / 四态 / 落点 / 差异）

| 截图编号 | 区域或坐标 | 控件 | 尺寸 | 间距 | 四态 | 本项目落点 | 差异说明 |
|---|---|---|---|---|---|---|---|
| 01 | x0–1903 / y0–46 | 标题栏与快速访问 | 高 46；控件 24×24 | 左右 12；控件 4 | hover / pressed / selected / disabled | `.tsTitlebar` / `.tsQuickAccess` | 仅保留 Word 范式元素；移除皮肤与模式快捷切换 |
| 01 | x0–1903 / y46–92 | 选项卡行 | 高 46；选项卡 56×32 | 选项卡 4 | 四态齐备 | `.tsRibbonTabs` / `.tsRibbonTab` | 固定文件 + 六个选项卡；第三方与红叉选项卡不渲染 |
| 01 | x0–1903 / y92–224 | 开始 Ribbon | 高 132；大控件 48×76；小控件 24×24 | 分组 12；组内 2–4 | 四态齐备 | `.tsRibbonBody` / `.tsRibbonGroup` | 分组、分隔线、字阶与留白按截图；功能未点亮项为 aria-disabled 占位 |
| 01 | x10–120 / y98–218 | 剪贴板 | 大控件 + 24×24 小控件 | 组内 4 | 四态齐备 | `RibbonHomeControls` + `WordPlaceholderControl` | 粘贴为大控件；剪切 / 复制 / 撤销 / 重做 / 全选为小控件 |
| 01 | x120–566 / y98–218 | 字体 | Combobox 168×24；小控件 24×24 | 行 4；列 2 | 四态齐备 | `FontCombobox` / `.tsRibbonControl` | 搜索与选择合并为同一控件；无静态五项 |
| 01 | x566–930 / y98–218 | 段落 | 小控件 24×24；下拉 96×24 | 行 4；列 2 | 四态齐备 | `RibbonHomeControls` + 占位 | 对齐、列表、缩进与间距保留；未接项只占位 |
| 01 | x930–1400 / y98–218 | 样式 | 样式下拉 160×24；标题按钮 24×24 | 组内 6 | 四态齐备 | `RibbonHomeControls` | 样式库位置与截图一致；不新增第二套样式模型 |
| 02 | x10–120 / y98–218 | 页面 | 大控件 48×76 | 组内 4 | 四态齐备 | `WordPlaceholderControl` | 封面 / 空白页 / 分页只占位 |
| 02 | x120–260 / y98–218 | 表格 | 大控件 48×76；小控件 24×24 | 组内 4 | 四态齐备 | `RibbonStructuredControls` | 表格入口保留；上下文选项卡只在真实表格出现 |
| 02 | x260–860 / y98–218 | 插图 | 大控件 48×76；字段 120×24 | 组内 4 | 四态齐备 | `RibbonStructuredControls` + 占位 | 不采用 3D / SmartArt / 屏幕截图，不渲染假入口 |
| 02 | x860–1903 / y98–218 | 链接 / 批注 / 页眉页脚 / 文本 / 符号 | 大控件 48×76 | 分组 12 | 四态齐备 | `WordPlaceholderControl` / 既有结构化控件 | 未接功能保持 aria-disabled；不弹「尚未实现」 |
| 04 | x10–470 / y98–218 | 页面设置 | 大控件 48×76；下拉 120×24 | 组内 4 | 四态齐备 | `RibbonPageControls` + 占位 | 页边距 / 纸张 / 标题保留既有入口 |
| 04 | x470–870 / y98–218 | 段落 | 数值字段 72×24 | 字段 8 | 四态齐备 | `WordPlaceholderControl` | 不再使用调试态窄数值条；字段按 Word 段落组排布 |
| 04 | x870–1903 / y98–218 | 排列 | 大控件 48×76；小控件 24×24 | 组内 4 | 四态齐备 | `WordPlaceholderControl` | 环绕 / 层叠等保持待拍板，不接功能 |
| 05 | x10–1903 / y98–218 | 引用六组 | 大控件 48×76；小控件 24×24 | 分组 12 | 四态齐备 | `RibbonStructuredControls` + 占位 | 目录 / 脚注 / 题注 / 交叉引用保留；文献与索引待拍板 |
| 06 | x10–1903 / y98–218 | 审阅八组 | 大控件 48×76；下拉 120×24 | 分组 12 | 四态齐备 | `WordPlaceholderControl` | 全部为占位；不声称批注 / 修订 / 保护已完成 |
| 07 | x10–1903 / y98–218 | 视图六组 | 大控件 48×76；小控件 24×24 | 分组 12 | 四态齐备 | `RibbonViewControls` + 占位 | 导航窗格三控件保留；其余未接 |
| 08 | x0–184 / y56–1121 | Backstage 导航 | 宽 184；导航项高 44 | 导航项 2 | 四态齐备 | `.tsBackstageNav` / `.tsBackstageItem` | 九个导航项；已点亮项才可交互 |
| 08 | x184–1903 / y56–1121 | 信息页 | 主区 1719；两栏 | 栏距 48 | 四态齐备 | `.tsBackstagePage` / `.tsBackstageProperties` | 保护 / 检查 / 历史 / 管理为占位；属性只读点亮 |
| 09 | x184–1903 / y56–1121 | 另存为页 | 位置栏 390；内容栏 1329 | 栏距 24 | 四态齐备 | `.tsBackstageColumns` | 云端位置不采用；目录选择器不作默认路径 |
| 10 | x184–1903 / y56–1121 | 导出页 | 左列表 340；内容 1379 | 栏距 24 | 四态齐备 | `.tsBackstageColumns` | PDF 槽位点亮；XPS 明确不采用 |
| 11 | x184–1903 / y56–1121 | 更改文件类型 | 两列格式卡 420×64 | 卡片 12 | 四态齐备 | `.tsBackstageTypeGrid` | 除 .typk 另存为外均不采用，不渲染可交互假入口 |

## 3. 按钮与交互规格表

| 按钮 ID | 位置（选项卡 · 分组） | 功能名 | Word 交互逻辑 | 出处（URL + 标题） | 对应原子 ID | 是否基础功能 | 状态 |
|---|---|---|---|---|---|---|---|
| `paste` | 开始 · 剪贴板 | 粘贴 | 点击粘贴剪贴板内容；Word 默认保留源格式并显示粘贴选项。 | [Control the formatting when you paste text](https://support.microsoft.com/zh-cn/word/control-the-formatting-when-you-paste-text) | `clipboard-actions` | 是 | 已点亮（pasteClipboard） |
| `cut` | 开始 · 剪贴板 | 剪切 | Ctrl+X 剪切选区并写入剪贴板。 | [Control the formatting when you paste text](https://support.microsoft.com/zh-cn/word/control-the-formatting-when-you-paste-text) | `clipboard-actions` | 是 | 已点亮（cutSelection） |
| `copy` | 开始 · 剪贴板 | 复制 | Ctrl+C 复制选区并写入剪贴板。 | [Control the formatting when you paste text](https://support.microsoft.com/zh-cn/word/control-the-formatting-when-you-paste-text) | `clipboard-actions` | 是 | 已接通（copySelection） |
| `undo` | 开始 · 剪贴板 | 撤销 | Ctrl+Z 逐步撤销；保存后仍可撤销。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `document-editing-core` | 是 | 已接通（dispatchUndo） |
| `redo` | 开始 · 剪贴板 | 重做 | Ctrl+Y / F4 重做；仅在撤销后可用。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `document-editing-core` | 是 | 已接通（dispatchRedo） |
| `select-all` | 开始 · 剪贴板 | 全选 | Ctrl+A 选择当前文档内容。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `document-editing-core` | 是 | 已接通（dispatchSelectAll） |
| `format-painter` | 开始 · 剪贴板 | 格式刷 | 复制格式并应用到后续选区；本轮未接。 | [Control the formatting when you paste text](https://support.microsoft.com/zh-cn/word/control-the-formatting-when-you-paste-text) | `—` | 否 | 占位 |
| `font-family` | 开始 · 字体 | 字体 | 输入即过滤，选择后写入字体语法补丁；搜索与选择为同一 Combobox。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（setFontFamily） |
| `font-size` | 开始 · 字体 | 字号 | 下拉选择字号；Ctrl+] / Ctrl+[ 可逐点调整。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（setFontSize） |
| `font-weight` | 开始 · 字体 | 字重 | 下拉选择字重并回显当前值。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（setFontWeight） |
| `bold` | 开始 · 字体 | 加粗 | Ctrl+B 切换加粗并回显按钮态。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（toggleStrong） |
| `italic` | 开始 · 字体 | 斜体 | Ctrl+I 切换斜体并回显按钮态。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（toggleEmphasis） |
| `underline` | 开始 · 字体 | 下划线 | Ctrl+U 切换下划线并回显按钮态。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（toggleUnderline） |
| `strike` | 开始 · 字体 | 删除线 | 切换删除线并回显按钮态。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（toggleStrikethrough） |
| `highlight` | 开始 · 字体 | 高亮 | 选择文本高亮颜色并回显当前状态。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（toggleHighlight） |
| `raw` | 开始 · 字体 | 行内代码 | 切换行内代码语法。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（toggleRaw） |
| `superscript` | 开始 · 字体 | 上标 | 切换上标并回显按钮态。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（toggleSuperscript） |
| `subscript` | 开始 · 字体 | 下标 | 切换下标并回显按钮态。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（toggleSubscript） |
| `text-color` | 开始 · 字体 | 字体颜色 | 打开唯一取色器；选择后写入颜色补丁。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-home-controls` | 是 | 已点亮（setTextColor） |
| `font-grow` | 开始 · 字体 | 增大字号 | 逐点增大所选文字字号（需选区）；到达 36pt 上限时提示且不写补丁。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-font-size-step` | 是 | 已点亮（stepFontSize） |
| `font-shrink` | 开始 · 字体 | 减小字号 | 逐点减小所选文字字号（需选区）；到达 10pt 下限时提示且不写补丁。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `ribbon-font-size-step` | 是 | 已点亮（stepFontSize） |
| `change-case` | 开始 · 字体 | 更改大小写 | Shift+F3 循环大小写；本轮未接。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `—` | 否 | 占位 |
| `clear-formatting` | 开始 · 字体 | 清除格式 | Ctrl+Space 清除手动字符格式；本轮未接。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `—` | 是 | 占位 |
| `bullet-list` | 开始 · 段落 | 项目符号 | 切换项目符号列表并回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（setBulletList） |
| `numbered-list` | 开始 · 段落 | 编号 | 切换编号列表并回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（setNumberedList） |
| `indent-decrease` | 开始 · 段落 | 减少缩进 | 减少列表层级或段落缩进。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（decreaseIndent） |
| `indent-increase` | 开始 · 段落 | 增加缩进 | 增加列表层级或段落缩进。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（increaseIndent） |
| `align-left` | 开始 · 段落 | 左对齐 | Ctrl+L 左对齐并回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（setTextAlign） |
| `align-center` | 开始 · 段落 | 居中 | Ctrl+E 居中并回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（setTextAlign） |
| `align-right` | 开始 · 段落 | 右对齐 | Ctrl+R 右对齐并回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（setTextAlign） |
| `align-justify` | 开始 · 段落 | 两端对齐 | Ctrl+J 两端对齐并回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（setTextAlign） |
| `line-spacing` | 开始 · 段落 | 行距 | 选择行距；Word 的更多选项打开段落对话框。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（setParagraphLineSpacing） |
| `paragraph-spacing` | 开始 · 段落 | 段距 | 选择段前 / 段后间距并回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-home-controls` | 是 | 已点亮（setParagraphSpacing） |
| `multilevel-list` | 开始 · 段落 | 多级列表 | 选择多级列表样式；本轮未接。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `—` | 否 | 占位 |
| `sort` | 开始 · 段落 | 排序 | 打开排序对话框；本轮未接。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `—` | 否 | 占位 |
| `show-marks` | 开始 · 段落 | 显示/隐藏编辑标记 | Ctrl+Shift+8 显示段落等编辑标记；本轮未接。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `—` | 否 | 占位 |
| `shading` | 开始 · 段落 | 底纹 | 选择段落底纹；本轮未接。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `—` | 否 | 占位 |
| `borders` | 开始 · 段落 | 边框 | 选择段落边框；本轮未接。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `—` | 否 | 占位 |
| `style` | 开始 · 样式 | 样式 | 选择样式应用到当前段落；悬停可预览。 | [Add and remove styles from the Quick Styles gallery](https://support.microsoft.com/en-us/word/add-and-remove-styles-from-the-quick-styles-gallery) | `ribbon-home-controls` | 是 | 已点亮（setParagraph） |
| `heading-1` | 开始 · 样式 | 标题 1 | Ctrl+Alt+1 应用标题 1 并回显。 | [Add and remove styles from the Quick Styles gallery](https://support.microsoft.com/en-us/word/add-and-remove-styles-from-the-quick-styles-gallery) | `ribbon-home-controls` | 是 | 已点亮（setHeading1） |
| `heading-2` | 开始 · 样式 | 标题 2 | Ctrl+Alt+2 应用标题 2 并回显。 | [Add and remove styles from the Quick Styles gallery](https://support.microsoft.com/en-us/word/add-and-remove-styles-from-the-quick-styles-gallery) | `ribbon-home-controls` | 是 | 已点亮（setHeading2） |
| `heading-3` | 开始 · 样式 | 标题 3 | Ctrl+Alt+3 应用标题 3 并回显。 | [Add and remove styles from the Quick Styles gallery](https://support.microsoft.com/en-us/word/add-and-remove-styles-from-the-quick-styles-gallery) | `ribbon-home-controls` | 是 | 已点亮（setHeading3） |
| `find` | 开始 · 编辑 | 查找 | Ctrl+F 打开底座查找面板并高亮全部匹配；只呈现，不产生语法补丁。 | [Find and replace text in Word](https://support.microsoft.com/en-us/word/training/find-and-replace-text-in-word) | `ribbon-find-replace-buttons` | 是 | 已接通（openFindPanel） |
| `replace` | 开始 · 编辑 | 替换 | Ctrl+H 打开底座替换面板；替换经唯一 SourceCommandPlan 通路落语法补丁。 | [Find and replace text in Word](https://support.microsoft.com/en-us/word/training/find-and-replace-text-in-word) | `ribbon-find-replace-buttons` | 是 | 已点亮（openReplacePanel） |
| `go-to` | 开始 · 编辑 | 转到 | 按页码或对象定位；本轮未接。 | [Find and replace text in Word](https://support.microsoft.com/en-us/word/training/find-and-replace-text-in-word) | `—` | 否 | 占位 |
| `cover-page` | 插入 · 页面 | 封面 | 从库中选择封面；再次插入会替换当前封面。 | [Insert a blank page in Word](https://support.microsoft.com/en-US/word/insert-a-blank-page-in-word) | `—` | 否 | 占位 |
| `blank-page` | 插入 · 页面 | 空白页 | 插入完整空白页（两个非 weak 的 #pagebreak() 之间）；与仅把后文推到下一页的分页符不同。 | [Insert a blank page in Word](https://support.microsoft.com/en-US/word/insert-a-blank-page-in-word) | `ribbon-break-controls` | 是 | 已点亮（insertBlankPage） |
| `page-break` | 插入 · 页面 | 分页 | Ctrl+Enter 插入手动分页符；复用底座 createInsertMenuEdit 的 page-break 原子。 | [Insert a blank page in Word](https://support.microsoft.com/en-US/word/insert-a-blank-page-in-word) | `ribbon-break-controls` | 是 | 已点亮（insertBreak） |
| `insert-table` | 插入 · 表格 | 表格 | 从网格选择行列，或打开插入表格对话框。 | [Insert a table](https://support.microsoft.com/en-us/word/training/insert-a-table) | `ribbon-structured-controls` | 是 | 已点亮（insertTable） |
| `edit-table` | 插入 · 表格 | 编辑表格 | 进入表格编辑；Word 显示表设计与表布局上下文选项卡。 | [Insert a table](https://support.microsoft.com/en-us/word/training/insert-a-table) | `ribbon-structured-controls` | 是 | 已接通（openTableEditor） |
| `table-columns` | 插入 · 表格 | 列宽 | 调整列轨并回显当前列宽。 | [Insert a table](https://support.microsoft.com/en-us/word/training/insert-a-table) | `ribbon-structured-controls` | 是 | 已点亮（setTableColumns） |
| `image-path` | 插入 · 插图 | 图片路径 | 输入文档内相对图片路径。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `ribbon-structured-controls` | 是 | 已接通（imagePathField） |
| `image-width` | 插入 · 插图 | 插入宽度 | 选择插入图片宽度。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `ribbon-structured-controls` | 是 | 已接通（imageWidthField） |
| `insert-image` | 插入 · 插图 | 图片 | 选择图片并插入；后续可用图片格式工具编辑。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `ribbon-structured-controls` | 是 | 已点亮（insertImage） |
| `image-width-set` | 插入 · 插图 | 图片大小 | 改写当前图片宽度并回显。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `ribbon-structured-controls` | 是 | 已点亮（setImageWidth） |
| `shapes` | 插入 · 插图 | 形状 | 从形状库选择后插入；本轮未接。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `—` | 否 | 占位 |
| `icons` | 插入 · 插图 | 图标 | 选择图标后插入；本轮未接。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `—` | 否 | 占位 |
| `models-3d` | 插入 · 插图 | 3D 模型 | Typst 无等价 3D 对象。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `—` | 否 | 不采用 |
| `smartart` | 插入 · 插图 | SmartArt | Typst 无等价 SmartArt 对象。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `—` | 否 | 不采用 |
| `chart` | 插入 · 插图 | 图表 | 选择图表类型后插入；本轮未接。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `—` | 否 | 占位 |
| `screenshot` | 插入 · 插图 | 屏幕截图 | 属于外部图像采集，不是 Typst 语法能力。 | [Make or find pictures to insert in Office documents](https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c) | `—` | 否 | 不采用 |
| `insert-link` | 插入 · 链接 | 链接 | Ctrl+K 打开链接；可链接文件、网页或文档位置。 | [创建或编辑超链接](https://support.microsoft.com/zh-cn/office/创建或编辑超链接-5d8c0804-f998-4143-86b1-1199735e07bf) | `ribbon-structured-controls` | 是 | 已点亮（insertLink） |
| `bookmark` | 插入 · 链接 | 书签 | 插入书签以链接文档位置；本轮未接。 | [创建或编辑超链接](https://support.microsoft.com/zh-cn/office/创建或编辑超链接-5d8c0804-f998-4143-86b1-1199735e07bf) | `—` | 否 | 占位 |
| `cross-reference-insert` | 插入 · 链接 | 交叉引用 | 从当前文档已存在的 <label> 中选择目标后插入 @label；无标签时禁用并说明原因。 | [创建或编辑超链接](https://support.microsoft.com/zh-cn/office/创建或编辑超链接-5d8c0804-f998-4143-86b1-1199735e07bf) | `ribbon-cross-reference-picker` | 是 | 已点亮（insertCrossReference） |
| `new-comment-insert` | 插入 · 批注 | 批注 | Ctrl+Alt+M 新建批注；本轮审阅方案待拍板。 | [Using modern comments in Word](https://support.microsoft.com/zh-cn/word/using-modern-comments-in-word) | `—` | 否 | 占位 |
| `header` | 插入 · 页眉和页脚 | 页眉 | 从库选择页眉并进入页眉编辑。 | [插入页码](https://support.microsoft.com/zh-cn/office/插入页码-9f366518-0500-4b45-903d-987d3827c007) | `—` | 否 | 占位 |
| `footer` | 插入 · 页眉和页脚 | 页脚 | 从库选择页脚并进入页脚编辑。 | [插入页码](https://support.microsoft.com/zh-cn/office/插入页码-9f366518-0500-4b45-903d-987d3827c007) | `—` | 否 | 占位 |
| `page-number` | 插入 · 页眉和页脚 | 页码 | 选择编号格式写入 #set page(numbering: ...)；none 表示取消页码。 | [插入页码](https://support.microsoft.com/zh-cn/office/插入页码-9f366518-0500-4b45-903d-987d3827c007) | `ribbon-page-numbering` | 是 | 已点亮（setPageNumbering） |
| `text-box` | 插入 · 文本 | 文本框 | 从库选择或绘制文本框；本轮未接。 | [Add, copy, or remove a text box in Word](https://support.microsoft.com/zh-tw/word/add-copy-or-remove-a-text-box-in-word) | `—` | 否 | 占位 |
| `quick-parts` | 插入 · 文本 | 文档部件 | 插入可复用文档部件；本轮未接。 | [Add, copy, or remove a text box in Word](https://support.microsoft.com/zh-tw/word/add-copy-or-remove-a-text-box-in-word) | `—` | 否 | 占位 |
| `wordart` | 插入 · 文本 | 艺术字 | Typst 无等价艺术字对象。 | [Add, copy, or remove a text box in Word](https://support.microsoft.com/zh-tw/word/add-copy-or-remove-a-text-box-in-word) | `—` | 否 | 不采用 |
| `drop-cap` | 插入 · 文本 | 首字下沉 | 设置首字下沉；本轮未接。 | [Add, copy, or remove a text box in Word](https://support.microsoft.com/zh-tw/word/add-copy-or-remove-a-text-box-in-word) | `—` | 否 | 占位 |
| `date-time` | 插入 · 文本 | 日期和时间 | 选择日期时间格式插入；本轮未接。 | [Add, copy, or remove a text box in Word](https://support.microsoft.com/zh-tw/word/add-copy-or-remove-a-text-box-in-word) | `—` | 否 | 占位 |
| `object` | 插入 · 文本 | 对象 | 外部 OLE 对象会引入第二模型。 | [Add, copy, or remove a text box in Word](https://support.microsoft.com/zh-tw/word/add-copy-or-remove-a-text-box-in-word) | `—` | 否 | 不采用 |
| `insert-math-inline` | 插入 · 符号 | 公式 | 插入行内公式；本轮保留基础入口。 | [Insert a symbol in Word](https://support.office.com/article/2a061ae9-5a6c-4407-b618-8dc3c9fd4f44) | `ribbon-structured-controls` | 是 | 已点亮（insertMath） |
| `insert-math-block` | 插入 · 符号 | 块公式 | 插入块级公式并回显。 | [Insert a symbol in Word](https://support.office.com/article/2a061ae9-5a6c-4407-b618-8dc3c9fd4f44) | `ribbon-structured-controls` | 是 | 已点亮（insertMath） |
| `symbol` | 插入 · 符号 | 符号 | 从符号对话框选择字体、子集与字符后插入。 | [Insert a symbol in Word](https://support.office.com/article/2a061ae9-5a6c-4407-b618-8dc3c9fd4f44) | `—` | 是 | 占位 |
| `number` | 插入 · 符号 | 编号 | 插入编号；本轮未接。 | [Insert a symbol in Word](https://support.office.com/article/2a061ae9-5a6c-4407-b618-8dc3c9fd4f44) | `—` | 否 | 占位 |
| `page-margin` | 布局 · 页面设置 | 页边距 | 从预设选择页边距；更多选项打开页面设置。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `ribbon-page-controls` | 是 | 已点亮（setPageMargin） |
| `page-layout` | 布局 · 页面设置 | 纸张方向/大小 | 选择纵向、横向或纸张大小并回显。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `ribbon-page-controls` | 是 | 已点亮（setPageLayout） |
| `doc-title` | 布局 · 页面设置 | 文档标题 | 编辑文档标题并写入语法补丁。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `ribbon-page-controls` | 是 | 已点亮（setDocumentTitle） |
| `text-direction` | 布局 · 页面设置 | 文字方向 | 选择文字方向；本轮未接。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `columns` | 布局 · 页面设置 | 分栏 | 选择栏数写入 #set page(columns: ...)；当前值从源码反查回显。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `ribbon-page-columns` | 是 | 已点亮（setPageColumns） |
| `breaks` | 布局 · 页面设置 | 分隔符 | 选择分页符 #pagebreak() 或分栏符 #colbreak()；分节符本轮不接。 | [Insert a blank page in Word](https://support.microsoft.com/en-US/word/insert-a-blank-page-in-word) | `ribbon-break-controls` | 是 | 已点亮（insertBreak） |
| `line-numbers` | 布局 · 页面设置 | 行号 | 设置行号范围与间隔；本轮未接。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `hyphenation` | 布局 · 页面设置 | 断字 | 设置自动或手动断字；本轮未接。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `indent-left` | 布局 · 段落 | 左缩进 | 输入长度写入 #block(inset: (left: ...))；当前值从源码反查回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-paragraph-metrics` | 是 | 已点亮（setIndentLeft） |
| `indent-right` | 布局 · 段落 | 右缩进 | 输入长度写入 #block(inset: (right: ...))；当前值从源码反查回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-paragraph-metrics` | 是 | 已点亮（setIndentRight） |
| `space-before` | 布局 · 段落 | 段前 | 输入长度写入 #block(above: ...)；当前值从源码反查回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-paragraph-metrics` | 是 | 已点亮（setSpaceBefore） |
| `space-after` | 布局 · 段落 | 段后 | 输入长度写入 #block(below: ...)；当前值从源码反查回显。 | [Adjust indents and spacing in Word](https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word) | `ribbon-paragraph-metrics` | 是 | 已点亮（setSpaceAfter） |
| `insert-include` | 布局 · 段落 | 包含源文件 | 选择同一 .typk 内源文件插入 include。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `ribbon-page-controls` | 是 | 已点亮（insertInclude） |
| `switch-file` | 布局 · 段落 | 切换文件 | 切换同一 .typk 内活动文件。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `ribbon-page-controls` | 是 | 已接通（switchActiveFile） |
| `position` | 布局 · 排列 | 位置 | 选择对象位置；Typst 仅部分可表达。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `wrap-text` | 布局 · 排列 | 环绕文字 | 选择文字环绕；Typst 无 Word 式环绕解析器。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `bring-forward` | 布局 · 排列 | 上移一层 | 调整层叠顺序；本轮未接。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `send-backward` | 布局 · 排列 | 下移一层 | 调整层叠顺序；本轮未接。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `selection-pane` | 布局 · 排列 | 选择窗格 | 列出并选择对象；本轮未接。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `align-objects` | 布局 · 排列 | 对齐 | 选择对象对齐方式；本轮未接。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `group-objects` | 布局 · 排列 | 组合 | 组合对象；本轮未接。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `rotate` | 布局 · 排列 | 旋转 | 旋转对象；本轮未接。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `—` | 否 | 占位 |
| `insert-toc` | 引用 · 目录 | 目录 | 从自动目录样式插入；标题变化后更新目录。 | [Insert a table of contents](https://support.office.com/en-us/article/insert-a-table-of-contents-882e8564-0edb-435e-84b5-1d8552ccf0c0) | `ribbon-structured-controls` | 是 | 已点亮（insertToc） |
| `add-text` | 引用 · 目录 | 添加文字 | 把当前段落加入目录级别；本轮未接。 | [Insert a table of contents](https://support.office.com/en-us/article/insert-a-table-of-contents-882e8564-0edb-435e-84b5-1d8552ccf0c0) | `—` | 否 | 占位 |
| `update-table` | 引用 · 目录 | 更新目录 | 选择仅更新页码或更新整个目录；本轮未接。 | [Insert a table of contents](https://support.office.com/en-us/article/insert-a-table-of-contents-882e8564-0edb-435e-84b5-1d8552ccf0c0) | `—` | 是 | 占位 |
| `insert-footnote` | 引用 · 脚注 | 插入脚注 | Ctrl+Alt+F 插入引用标记并输入脚注。 | [Add footnotes and endnotes](https://support.microsoft.com/en-us/word/add-footnotes-and-endnotes) | `ribbon-structured-controls` | 是 | 已点亮（insertFootnote） |
| `next-footnote` | 引用 · 脚注 | 下一条脚注 | Alt+Shift+> 跳到下一条脚注；本轮未接。 | [Add footnotes and endnotes](https://support.microsoft.com/en-us/word/add-footnotes-and-endnotes) | `—` | 是 | 占位 |
| `show-notes` | 引用 · 脚注 | 显示备注 | 打开脚注 / 尾注窗格；本轮未接。 | [Add footnotes and endnotes](https://support.microsoft.com/en-us/word/add-footnotes-and-endnotes) | `—` | 否 | 占位 |
| `insert-citation` | 引用 · 引文与书目 | 插入引文 | 新建来源或占位符后插入引文；待用户拍板。 | [在 Word 文档中添加引文](https://support.microsoft.com/zh-cn/office/在-word-文档中添加引文-ab9322bb-a8d3-47f4-80c8-63c06779f127) | `—` | 否 | 占位 |
| `manage-sources` | 引用 · 引文与书目 | 管理源 | 在主列表与当前列表间管理来源；待用户拍板。 | [在 Word 文档中添加引文](https://support.microsoft.com/zh-cn/office/在-word-文档中添加引文-ab9322bb-a8d3-47f4-80c8-63c06779f127) | `—` | 否 | 占位 |
| `citation-style` | 引用 · 引文与书目 | 样式 | 选择 APA、MLA 等样式；待用户拍板。 | [在 Word 文档中添加引文](https://support.microsoft.com/zh-cn/office/在-word-文档中添加引文-ab9322bb-a8d3-47f4-80c8-63c06779f127) | `—` | 否 | 占位 |
| `bibliography` | 引用 · 引文与书目 | 书目 | 插入书目或作品引用；待用户拍板。 | [在 Word 文档中添加引文](https://support.microsoft.com/zh-cn/office/在-word-文档中添加引文-ab9322bb-a8d3-47f4-80c8-63c06779f127) | `—` | 否 | 占位 |
| `insert-caption` | 引用 · 题注 | 插入题注 | 选择标签、位置与编号后插入题注。 | [Add, format, or delete captions in Word](https://support.microsoft.com/en-us/word/add-format-or-delete-captions-in-word) | `ribbon-structured-controls` | 是 | 已点亮（insertFigureCaption） |
| `table-of-figures` | 引用 · 题注 | 插入表目录 | 从题注生成图表目录；本轮未接。 | [Add, format, or delete captions in Word](https://support.microsoft.com/en-us/word/add-format-or-delete-captions-in-word) | `—` | 否 | 占位 |
| `insert-reference` | 引用 · 题注 | 交叉引用 | 选择引用类型与目标后插入。 | [Add, format, or delete captions in Word](https://support.microsoft.com/en-us/word/add-format-or-delete-captions-in-word) | `ribbon-structured-controls` | 是 | 已点亮（insertReference） |
| `insert-label` | 引用 · 题注 | 标签 | 插入 Typst 标签供交叉引用使用。 | [Add, format, or delete captions in Word](https://support.microsoft.com/en-us/word/add-format-or-delete-captions-in-word) | `ribbon-structured-controls` | 是 | 已点亮（insertLabel） |
| `mark-entry` | 引用 · 索引 | 标记索引项 | Alt+Shift+X 标记当前或全部出现位置；待用户拍板。 | [Create and update an index in Word](https://support.microsoft.com/en-us/office/cc502c71-a605-41fd-9a02-cda9d14bf073) | `—` | 否 | 占位 |
| `insert-index` | 引用 · 索引 | 插入索引 | 选择类型、栏数与格式后插入；待用户拍板。 | [Create and update an index in Word](https://support.microsoft.com/en-us/office/cc502c71-a605-41fd-9a02-cda9d14bf073) | `—` | 否 | 占位 |
| `update-index` | 引用 · 索引 | 更新索引 | F9 更新所选索引；待用户拍板。 | [Create and update an index in Word](https://support.microsoft.com/en-us/office/cc502c71-a605-41fd-9a02-cda9d14bf073) | `—` | 否 | 占位 |
| `mark-citation` | 引用 · 引文目录 | 标记引文 | Alt+Shift+I 标记引文目录项；待用户拍板。 | [Create and update an index in Word](https://support.microsoft.com/en-us/office/cc502c71-a605-41fd-9a02-cda9d14bf073) | `—` | 否 | 占位 |
| `insert-authorities` | 引用 · 引文目录 | 插入引文目录 | 插入引文目录；待用户拍板。 | [Create and update an index in Word](https://support.microsoft.com/en-us/office/cc502c71-a605-41fd-9a02-cda9d14bf073) | `—` | 否 | 占位 |
| `update-authorities` | 引用 · 引文目录 | 更新引文目录 | 更新引文目录；待用户拍板。 | [Create and update an index in Word](https://support.microsoft.com/en-us/office/cc502c71-a605-41fd-9a02-cda9d14bf073) | `—` | 否 | 占位 |
| `editor` | 审阅 · 校对 | 编辑器 | F7 打开编辑器并逐项应用或忽略建议；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `spelling-grammar` | 审阅 · 校对 | 拼写和语法 | 打开拼写和语法对话框；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `thesaurus` | 审阅 · 校对 | 同义词库 | 查看同义词建议；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `word-count` | 审阅 · 校对 | 字数统计 | 显示字数、字符与段落统计；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `translate` | 审阅 · 语言 | 翻译 | 翻译所选内容或文档；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `proofing-language` | 审阅 · 语言 | 语言 | 设置校对语言；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `simplified-traditional` | 审阅 · 语言 | 中文简繁转换 | 在简体与繁体间转换；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `accessibility-check` | 审阅 · 辅助功能 | 检查辅助功能 | 检查并修复辅助功能问题；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `new-comment` | 审阅 · 批注 | 新建批注 | Ctrl+Alt+M 新建并发布批注；待用户拍板。 | [Using modern comments in Word](https://support.microsoft.com/zh-cn/word/using-modern-comments-in-word) | `—` | 否 | 占位 |
| `delete-comment` | 审阅 · 批注 | 删除 | 删除当前批注；待用户拍板。 | [Using modern comments in Word](https://support.microsoft.com/zh-cn/word/using-modern-comments-in-word) | `—` | 否 | 占位 |
| `previous-comment` | 审阅 · 批注 | 上一条 | 定位上一条批注；待用户拍板。 | [Using modern comments in Word](https://support.microsoft.com/zh-cn/word/using-modern-comments-in-word) | `—` | 否 | 占位 |
| `next-comment` | 审阅 · 批注 | 下一条 | 定位下一条批注；待用户拍板。 | [Using modern comments in Word](https://support.microsoft.com/zh-cn/word/using-modern-comments-in-word) | `—` | 否 | 占位 |
| `show-comments` | 审阅 · 批注 | 显示批注 | 切换上下文或列表视图；待用户拍板。 | [Using modern comments in Word](https://support.microsoft.com/zh-cn/word/using-modern-comments-in-word) | `—` | 否 | 占位 |
| `track-changes` | 审阅 · 标记 | 修订 | Ctrl+Shift+E 切换修订并高亮状态；待用户拍板。 | [Track changes in Word](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | `—` | 否 | 占位 |
| `display-for-review` | 审阅 · 标记 | 显示以供审阅 | 选择简单标记、所有标记、无标记或原始状态；待用户拍板。 | [Track changes in Word](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | `—` | 否 | 占位 |
| `show-markup` | 审阅 · 标记 | 显示标记 | 选择插入删除、格式与审阅者；待用户拍板。 | [Track changes in Word](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | `—` | 否 | 占位 |
| `review-pane` | 审阅 · 标记 | 审阅窗格 | 打开垂直或水平审阅窗格；待用户拍板。 | [Track changes in Word](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | `—` | 否 | 占位 |
| `accept-change` | 审阅 · 修订 | 接受 | 接受当前、全部显示或全部修订；待用户拍板。 | [Track changes in Word](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | `—` | 否 | 占位 |
| `reject-change` | 审阅 · 修订 | 拒绝 | 拒绝当前、全部显示或全部修订；待用户拍板。 | [Track changes in Word](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | `—` | 否 | 占位 |
| `previous-change` | 审阅 · 修订 | 上一处 | 定位上一处修订；待用户拍板。 | [Track changes in Word](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | `—` | 否 | 占位 |
| `next-change` | 审阅 · 修订 | 下一处 | 定位下一处修订；待用户拍板。 | [Track changes in Word](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | `—` | 否 | 占位 |
| `compare` | 审阅 · 比较 | 比较 | 选择原文与修订稿，默认在新文档显示差异；待用户拍板。 | [Compare document differences using the legal blackline option](https://support.microsoft.com/en-us/word/compare-document-differences-using-the-legal-blackline-option) | `—` | 否 | 占位 |
| `combine` | 审阅 · 比较 | 合并 | 合并多位审阅者的修订；待用户拍板。 | [Compare document differences using the legal blackline option](https://support.microsoft.com/en-us/word/compare-document-differences-using-the-legal-blackline-option) | `—` | 否 | 占位 |
| `block-authors` | 审阅 · 保护 | 阻止作者 | 限制其他作者编辑；待用户拍板。 | [Make a document read-only in Word](https://support.microsoft.com/zh-tw/office/将文档设为只读-5c25909c-46d9-4eb0-9d1f-d072a560e340) | `—` | 否 | 占位 |
| `restrict-editing` | 审阅 · 保护 | 限制编辑 | 选择只读、修订或批注并开始强制保护；待用户拍板。 | [Make a document read-only in Word](https://support.microsoft.com/zh-tw/office/将文档设为只读-5c25909c-46d9-4eb0-9d1f-d072a560e340) | `—` | 否 | 占位 |
| `read-view` | 视图 · 视图 | 阅读视图 | 进入阅读视图；Esc 返回。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `print-view` | 视图 · 视图 | 页面视图 | Ctrl+Alt+P 进入页面视图；本轮未接按钮。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 是 | 占位 |
| `web-view` | 视图 · 视图 | Web 版式视图 | 进入 Web 版式视图；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `outline-view` | 视图 · 视图 | 大纲 | 进入大纲视图；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `draft-view` | 视图 · 视图 | 草稿 | 进入草稿视图；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `focus` | 视图 · 沉浸式 | 专注 | 隐藏干扰并聚焦页面；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `immersive-reader` | 视图 · 沉浸式 | 沉浸式阅读器 | 进入沉浸式阅读；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `vertical-pages` | 视图 · 页面移动 | 垂直 | 垂直滚动页面；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `side-by-side-pages` | 视图 · 页面移动 | 翻页 | 并排翻页；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `ruler` | 视图 · 显示 | 标尺 | 显示或隐藏标尺；本轮未接。 | [Show the ruler](https://support.microsoft.com/zh-cn/word/training/show-the-ruler) | `—` | 是 | 占位 |
| `gridlines` | 视图 · 显示 | 网格线 | 显示或隐藏网格线；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `toggle-navigation-pane` | 视图 · 显示 | 导航窗格 | 切换导航窗格并回显。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `navigation-pane-outline` | 是 | 已接通（toggleNavigationPane） |
| `nav-view-outline` | 视图 · 显示 | 大纲 | 导航窗格切到大纲并回显。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `navigation-pane-outline` | 是 | 已接通（setNavigationPaneView） |
| `nav-view-thumbnails` | 视图 · 显示 | 页面缩略图 | 导航窗格切到页面缩略图并回显。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `page-thumbnails` | 是 | 已接通（setNavigationPaneView） |
| `zoom` | 视图 · 缩放 | 缩放 | 打开缩放对话框；本轮未接。 | [Zoom in or out of a document](https://support.microsoft.com/zh-cn/excel/zoom-in-or-out-of-a-document-presentation-or-worksheet) | `—` | 是 | 占位 |
| `zoom-100` | 视图 · 缩放 | 100% | 恢复 100% 缩放；本轮未接。 | [Zoom in or out of a document](https://support.microsoft.com/zh-cn/excel/zoom-in-or-out-of-a-document-presentation-or-worksheet) | `—` | 是 | 占位 |
| `one-page` | 视图 · 缩放 | 单页 | 一页显示；本轮未接。 | [Zoom in or out of a document](https://support.microsoft.com/zh-cn/excel/zoom-in-or-out-of-a-document-presentation-or-worksheet) | `—` | 否 | 占位 |
| `multiple-pages` | 视图 · 缩放 | 多页 | 多页显示；本轮未接。 | [Zoom in or out of a document](https://support.microsoft.com/zh-cn/excel/zoom-in-or-out-of-a-document-presentation-or-worksheet) | `—` | 否 | 占位 |
| `page-width` | 视图 · 缩放 | 页宽 | 按页宽显示；本轮未接。 | [Zoom in or out of a document](https://support.microsoft.com/zh-cn/excel/zoom-in-or-out-of-a-document-presentation-or-worksheet) | `—` | 否 | 占位 |
| `new-window` | 视图 · 窗口 | 新建窗口 | 为当前文档新建窗口；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `arrange-all` | 视图 · 窗口 | 全部重排 | 重排全部窗口；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `split-window` | 视图 · 窗口 | 拆分 | Ctrl+Alt+S 拆分窗口；待用户拍板。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `side-by-side` | 视图 · 窗口 | 并排查看 | 并排查看两个窗口；待用户拍板。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `sync-scroll` | 视图 · 窗口 | 同步滚动 | 同步两个窗口滚动；待用户拍板。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `reset-window` | 视图 · 窗口 | 重设窗口位置 | 恢复窗口位置；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `switch-window` | 视图 · 窗口 | 切换窗口 | 在文档窗口间切换；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 否 | 占位 |
| `quick-save` | topbar · 快速访问 | 保存 | Ctrl+S 保存当前文档；已有 .typk 原子写回。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `typk-single-file-lifecycle` | 是 | 已接通（saveTypk） |
| `quick-undo` | topbar · 快速访问 | 撤销 | Ctrl+Z 撤销；按钮态由撤销栈回显。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `document-editing-core` | 是 | 已接通（dispatchUndo） |
| `quick-redo` | topbar · 快速访问 | 重做 | Ctrl+Y 重做；仅在撤销后可用。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `document-editing-core` | 是 | 已接通（dispatchRedo） |
| `document-title` | topbar · 文档 | 文档名 | 显示 .typk 文档名，不显示 main.typ 等内部源码文件名。 | [Use the File tab to start Backstage](https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53) | `typk-single-file-lifecycle` | 是 | 已接通（showDocumentName） |
| `top-search` | topbar · 文档 | 搜索 | Word 顶栏搜索框；本轮不接搜索功能。 | [Use the File tab to start Backstage](https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53) | `—` | 否 | 占位 |
| `tab-file` | tabs · 选项卡 | 文件 | 打开 Backstage；Esc 或返回箭头关闭。 | [Use the File tab to start Backstage](https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53) | `presentation-refinement` | 是 | 已接通（openBackstage） |
| `tab-home` | tabs · 选项卡 | 开始 | Alt+H 打开开始选项卡。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `presentation-refinement` | 是 | 已接通（selectTab） |
| `tab-insert` | tabs · 选项卡 | 插入 | Alt+N 打开插入选项卡。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `presentation-refinement` | 是 | 已接通（selectTab） |
| `tab-layout` | tabs · 选项卡 | 布局 | Alt+P 打开布局选项卡。 | [Change page orientation to landscape or portrait](https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait) | `presentation-refinement` | 是 | 已接通（selectTab） |
| `tab-references` | tabs · 选项卡 | 引用 | Alt+S 打开引用选项卡。 | [Insert a table of contents](https://support.office.com/en-us/article/insert-a-table-of-contents-882e8564-0edb-435e-84b5-1d8552ccf0c0) | `presentation-refinement` | 是 | 已接通（selectTab） |
| `tab-review` | tabs · 选项卡 | 审阅 | Alt+R 打开审阅选项卡。 | [Track changes in Word](https://support.microsoft.com/en-us/word/training/track-changes-in-word) | `presentation-refinement` | 是 | 已接通（selectTab） |
| `tab-view` | tabs · 选项卡 | 视图 | Alt+W 打开视图选项卡。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `presentation-refinement` | 是 | 已接通（selectTab） |
| `table-design` | context · 表格上下文 | 表设计 | 仅在真实表格上下文出现、离表收起；本轮不常驻、不接功能。 | [Insert a table](https://support.microsoft.com/en-us/word/training/insert-a-table) | `—` | 否 | 占位 |
| `table-layout` | context · 表格上下文 | 表布局 | 仅在真实表格上下文出现、离表收起；本轮不常驻、不接功能。 | [Insert a table](https://support.microsoft.com/en-us/word/training/insert-a-table) | `—` | 否 | 占位 |
| `backstage-back` | backstage · 导航 | 返回 | 返回文档；Esc 等效。 | [Use the File tab to start Backstage](https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53) | `backstage-v013-slots` | 是 | 已接通（closeBackstage） |
| `backstage-new` | backstage · 导航 | 新建 | 新建文档；本轮不接。 | [Use the File tab to start Backstage](https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53) | `—` | 否 | 占位 |
| `backstage-open` | backstage · 导航 | 打开 | 打开一个 .typk 单文件。 | [Use the File tab to start Backstage](https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53) | `typk-single-file-lifecycle` | 是 | 已接通（openTypk） |
| `backstage-save` | backstage · 导航 | 保存 | 原子写回当前 .typk。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `typk-single-file-lifecycle` | 是 | 已接通（saveTypk） |
| `backstage-save-as` | backstage · 导航 | 另存为 | 选择目标并另存为一个 .typk。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `typk-single-file-lifecycle` | 是 | 已接通（saveTypkAs） |
| `backstage-print` | backstage · 导航 | 打印 | 打印当前文档；本轮不接。 | [Use the File tab to start Backstage](https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53) | `—` | 否 | 占位 |
| `backstage-export` | backstage · 导航 | 导出 | 进入导出页。 | [Save or convert to PDF or XPS in Office desktop apps](https://support.microsoft.com/en-us/office/collab-files/save-or-convert-to-pdf-or-xps-in-office-desktop-apps) | `export-dialog-slot` | 是 | 已接通（openExportPage） |
| `backstage-account` | backstage · 导航 | 账户 | 账户与服务信息；本轮不接。 | [Use the File tab to start Backstage](https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53) | `—` | 否 | 占位 |
| `backstage-options` | backstage · 导航 | 选项 | 打开设置；外观三皮肤三模式在此可达。 | [Customize the Ribbon in Word](https://support.microsoft.com/zh-hk/word/customize-the-ribbon-in-word) | `appearance-theme` | 是 | 已接通（openOptionsPage） |
| `info-properties` | backstage · 信息 | 属性 | 只读显示文档名、Typst 版本、包/字体与同步状态。 | [信息选项卡](https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0) | `backstage-v013-slots` | 是 | 已接通（showProperties） |
| `info-protect` | backstage · 信息 | 保护文档 | 控制他人可做的更改；本轮不接。 | [Make a document read-only in Word](https://support.microsoft.com/zh-tw/office/将文档设为只读-5c25909c-46d9-4eb0-9d1f-d072a560e340) | `—` | 否 | 占位 |
| `info-inspect` | backstage · 信息 | 检查文档 | 检查隐藏数据与个人信息；本轮不接。 | [信息选项卡](https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0) | `—` | 否 | 占位 |
| `info-history` | backstage · 信息 | 版本历史记录 | 查看并还原以前版本；待用户拍板。 | [信息选项卡](https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0) | `—` | 否 | 占位 |
| `info-manage` | backstage · 信息 | 管理文档 | 浏览或恢复未保存文件；本轮不接。 | [信息选项卡](https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0) | `—` | 否 | 占位 |
| `info-upload` | backstage · 信息 | 上传 | 需要云端账户与网络。 | [信息选项卡](https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0) | `—` | 否 | 不采用 |
| `info-share` | backstage · 信息 | 共享 | 需要云端账户与网络。 | [信息选项卡](https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0) | `—` | 否 | 不采用 |
| `info-copy-path` | backstage · 信息 | 复制路径 | 会暴露内部临时目录。 | [信息选项卡](https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0) | `—` | 否 | 不采用 |
| `info-open-location` | backstage · 信息 | 打开文件位置 | 会暴露内部临时目录。 | [信息选项卡](https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0) | `—` | 否 | 不采用 |
| `save-as-location` | backstage · 另存为 | 位置 | 只选择 .typk 单文件，不把目录选择器作默认路径。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `typk-single-file-lifecycle` | 是 | 已接通（saveTypkAs） |
| `save-as-name` | backstage · 另存为 | 文件名 | 显示当前 .typk 文件名。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `typk-single-file-lifecycle` | 是 | 已接通（saveTypkAs） |
| `save-as-type` | backstage · 另存为 | 文件类型 | 唯一类型为 .typk。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `typk-single-file-lifecycle` | 是 | 已接通（saveTypkAs） |
| `save-as-save` | backstage · 另存为 | 保存 | 原子写回同一 .typk。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `typk-single-file-lifecycle` | 是 | 已接通（saveTypkAs） |
| `save-as-recent` | backstage · 另存为 | 最近 | 最近文件列表；本轮不接。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 占位 |
| `save-as-cloud` | backstage · 另存为 | 云端位置 | 需要云端账户与网络。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 不采用 |
| `save-as-browse` | backstage · 另存为 | 浏览 | 打开文件选择；本轮不作为默认打开路径。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 占位 |
| `export-create-pdf-xps` | backstage · 导出 | 创建 PDF/XPS 文档 | 打开既有导出对话框；本项目只提供 PDF，XPS 不采用。 | [Save or convert to PDF or XPS in Office desktop apps](https://support.microsoft.com/en-us/office/collab-files/save-or-convert-to-pdf-or-xps-in-office-desktop-apps) | `export-dialog-slot` | 是 | 已接通（openExportTool） |
| `export-change-type` | backstage · 导出 | 更改文件类型 | 进入更改文件类型页；本轮不接。 | [Save or convert to PDF or XPS in Office desktop apps](https://support.microsoft.com/en-us/office/collab-files/save-or-convert-to-pdf-or-xps-in-office-desktop-apps) | `—` | 否 | 占位 |
| `change-type-save-as` | backstage · 更改文件类型 | 另存为 | 另存为一个 .typk。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `typk-single-file-lifecycle` | 是 | 已接通（saveTypkAs） |
| `change-type-docx` | backstage · 更改文件类型 | Word 文档 (*.docx) | 本轮禁止实现 docx 双向转换。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 不采用 |
| `change-type-doc` | backstage · 更改文件类型 | Word 97-2003 (*.doc) | Typst 无原生目标且需外部转换。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 不采用 |
| `change-type-odt` | backstage · 更改文件类型 | OpenDocument (*.odt) | 无等价语义映射。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 不采用 |
| `change-type-dotx` | backstage · 更改文件类型 | 模板 (*.dotx) | 不是 .typk 单文件容器。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 不采用 |
| `change-type-txt` | backstage · 更改文件类型 | 纯文本 (*.txt) | 会丢失排版与包/字体版本。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 不采用 |
| `change-type-rtf` | backstage · 更改文件类型 | RTF (*.rtf) | 需第二富文本模型。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 不采用 |
| `change-type-mht` | backstage · 更改文件类型 | 单个文件网页 (*.mht) | 依赖 HTML/CSS 近似排版。 | [Save, back up, and recover a file in Microsoft Office](https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office) | `—` | 否 | 不采用 |
| `status-page` | status · 状态栏 | 页码 | 显示当前页 / 总页数；本轮只保留位置。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 是 | 占位 |
| `status-words` | status · 状态栏 | 字数 | 显示字数；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `status-language` | status · 状态栏 | 语言 | 显示校对语言；待用户拍板。 | [Check grammar, spelling, and more in Word](https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word) | `—` | 否 | 占位 |
| `status-view` | status · 状态栏 | 视图快捷方式 | 切换页面视图；本轮未接。 | [Use the Navigation pane in Word](https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word) | `—` | 是 | 占位 |
| `status-zoom` | status · 状态栏 | 缩放 | 显示与调整缩放；本轮未接。 | [Zoom in or out of a document](https://support.microsoft.com/zh-cn/excel/zoom-in-or-out-of-a-document-presentation-or-worksheet) | `—` | 是 | 占位 |
| `native-context-menu` | context-menu · 右键菜单 | 文档右键菜单 | 由底座按真实目标提供菜单；本轮不另画第二套等价菜单。 | [Keyboard shortcuts in Word](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2) | `document-editing-core` | 是 | 已接通（showDocumentContextMenu） |

## 4. 规格统计与点亮率

- 规格条目：226。
- 基础功能分母：105（唯一分母，不得收窄）。
- 已点亮（按钮/对话框 → 语法补丁 → 真实渲染 → 源码反查 → 按钮态回显 → 可撤销）：57。
- 已接通但不产生语法补丁（不计入分子）：37。
- 未点亮基础功能：11。
- **真实点亮率：57 / 105 = 54.3%**（目标 80%；未达如实报告，不收窄断言、不用假按钮凑数）。
- 外壳占位：115。
- 不采用：17。

### 4.1 未点亮的基础功能与原因

| 按钮 ID | 位置 | 功能名 | 未点亮原因 |
|---|---|---|---|
| `clear-formatting` | 开始 · 字体 | 清除格式 | Ctrl+Space 清除手动字符格式；本轮未接。 |
| `symbol` | 插入 · 符号 | 符号 | 从符号对话框选择字体、子集与字符后插入。 |
| `update-table` | 引用 · 目录 | 更新目录 | 选择仅更新页码或更新整个目录；本轮未接。 |
| `next-footnote` | 引用 · 脚注 | 下一条脚注 | Alt+Shift+> 跳到下一条脚注；本轮未接。 |
| `print-view` | 视图 · 视图 | 页面视图 | Ctrl+Alt+P 进入页面视图；本轮未接按钮。 |
| `ruler` | 视图 · 显示 | 标尺 | 显示或隐藏标尺；本轮未接。 |
| `zoom` | 视图 · 缩放 | 缩放 | 打开缩放对话框；本轮未接。 |
| `zoom-100` | 视图 · 缩放 | 100% | 恢复 100% 缩放；本轮未接。 |
| `status-page` | status · 状态栏 | 页码 | 显示当前页 / 总页数；本轮只保留位置。 |
| `status-view` | status · 状态栏 | 视图快捷方式 | 切换页面视图；本轮未接。 |
| `status-zoom` | status · 状态栏 | 缩放 | 显示与调整缩放；本轮未接。 |

### 4.2 已接通但不计入点亮率

| 按钮 ID | 位置 | 功能名 | 动作 |
|---|---|---|---|
| `copy` | 开始 · 剪贴板 | 复制 | copySelection |
| `undo` | 开始 · 剪贴板 | 撤销 | dispatchUndo |
| `redo` | 开始 · 剪贴板 | 重做 | dispatchRedo |
| `select-all` | 开始 · 剪贴板 | 全选 | dispatchSelectAll |
| `find` | 开始 · 编辑 | 查找 | openFindPanel |
| `edit-table` | 插入 · 表格 | 编辑表格 | openTableEditor |
| `image-path` | 插入 · 插图 | 图片路径 | imagePathField |
| `image-width` | 插入 · 插图 | 插入宽度 | imageWidthField |
| `switch-file` | 布局 · 段落 | 切换文件 | switchActiveFile |
| `toggle-navigation-pane` | 视图 · 显示 | 导航窗格 | toggleNavigationPane |
| `nav-view-outline` | 视图 · 显示 | 大纲 | setNavigationPaneView |
| `nav-view-thumbnails` | 视图 · 显示 | 页面缩略图 | setNavigationPaneView |
| `quick-save` | topbar · 快速访问 | 保存 | saveTypk |
| `quick-undo` | topbar · 快速访问 | 撤销 | dispatchUndo |
| `quick-redo` | topbar · 快速访问 | 重做 | dispatchRedo |
| `document-title` | topbar · 文档 | 文档名 | showDocumentName |
| `tab-file` | tabs · 选项卡 | 文件 | openBackstage |
| `tab-home` | tabs · 选项卡 | 开始 | selectTab |
| `tab-insert` | tabs · 选项卡 | 插入 | selectTab |
| `tab-layout` | tabs · 选项卡 | 布局 | selectTab |
| `tab-references` | tabs · 选项卡 | 引用 | selectTab |
| `tab-review` | tabs · 选项卡 | 审阅 | selectTab |
| `tab-view` | tabs · 选项卡 | 视图 | selectTab |
| `backstage-back` | backstage · 导航 | 返回 | closeBackstage |
| `backstage-open` | backstage · 导航 | 打开 | openTypk |
| `backstage-save` | backstage · 导航 | 保存 | saveTypk |
| `backstage-save-as` | backstage · 导航 | 另存为 | saveTypkAs |
| `backstage-export` | backstage · 导航 | 导出 | openExportPage |
| `backstage-options` | backstage · 导航 | 选项 | openOptionsPage |
| `info-properties` | backstage · 信息 | 属性 | showProperties |
| `save-as-location` | backstage · 另存为 | 位置 | saveTypkAs |
| `save-as-name` | backstage · 另存为 | 文件名 | saveTypkAs |
| `save-as-type` | backstage · 另存为 | 文件类型 | saveTypkAs |
| `save-as-save` | backstage · 另存为 | 保存 | saveTypkAs |
| `export-create-pdf-xps` | backstage · 导出 | 创建 PDF/XPS 文档 | openExportTool |
| `change-type-save-as` | backstage · 更改文件类型 | 另存为 | saveTypkAs |
| `native-context-menu` | context-menu · 右键菜单 | 文档右键菜单 | showDocumentContextMenu |

## 5. 三处 P0 落点

- P0-2A 字体：`FontCombobox` 是唯一搜索 + 选择控件；`typestory-fonts/service.ts` 每次会话扫描系统字体目录并解析 family；`use-typestory-ribbon.ts` 与 Tinymist FontBook 取精确交集；失败显示「字体服务不可用」，无静态五项。
- P0-2B 顶栏：`ShellSkeleton.tsx` 不再渲染皮肤 / 模式快捷切换；Backstage「选项」打开设置面板，三皮肤 × 三模式在同一处可达。
- P0-2C UI：旧自建 Ribbon 外壳由 Word 规格数据与占位控件替换；逐处落点见 §2，功能假按钮数由门禁断言为 0。

## 6. 来源登记

| 来源键 | 标题 | URL |
|---|---|---|
| `file` | Use the File tab to start Backstage | https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53 |
| `info` | 信息选项卡 | https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0 |
| `save` | Save, back up, and recover a file in Microsoft Office | https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office |
| `export` | Save or convert to PDF or XPS in Office desktop apps | https://support.microsoft.com/en-us/office/collab-files/save-or-convert-to-pdf-or-xps-in-office-desktop-apps |
| `options` | Customize the Ribbon in Word | https://support.microsoft.com/zh-hk/word/customize-the-ribbon-in-word |
| `clipboard` | Control the formatting when you paste text | https://support.microsoft.com/zh-cn/word/control-the-formatting-when-you-paste-text |
| `shortcuts` | Keyboard shortcuts in Word | https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2 |
| `paragraph` | Adjust indents and spacing in Word | https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word |
| `styles` | Add and remove styles from the Quick Styles gallery | https://support.microsoft.com/en-us/word/add-and-remove-styles-from-the-quick-styles-gallery |
| `find` | Find and replace text in Word | https://support.microsoft.com/en-us/word/training/find-and-replace-text-in-word |
| `pages` | Insert a blank page in Word | https://support.microsoft.com/en-US/word/insert-a-blank-page-in-word |
| `table` | Insert a table | https://support.microsoft.com/en-us/word/training/insert-a-table |
| `illustrations` | Make or find pictures to insert in Office documents | https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c |
| `link` | 创建或编辑超链接 | https://support.microsoft.com/zh-cn/office/创建或编辑超链接-5d8c0804-f998-4143-86b1-1199735e07bf |
| `header` | 插入页码 | https://support.microsoft.com/zh-cn/office/插入页码-9f366518-0500-4b45-903d-987d3827c007 |
| `text` | Add, copy, or remove a text box in Word | https://support.microsoft.com/zh-tw/word/add-copy-or-remove-a-text-box-in-word |
| `symbol` | Insert a symbol in Word | https://support.office.com/article/2a061ae9-5a6c-4407-b618-8dc3c9fd4f44 |
| `layout` | Change page orientation to landscape or portrait | https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait |
| `toc` | Insert a table of contents | https://support.office.com/en-us/article/insert-a-table-of-contents-882e8564-0edb-435e-84b5-1d8552ccf0c0 |
| `footnote` | Add footnotes and endnotes | https://support.microsoft.com/en-us/word/add-footnotes-and-endnotes |
| `citation` | 在 Word 文档中添加引文 | https://support.microsoft.com/zh-cn/office/在-word-文档中添加引文-ab9322bb-a8d3-47f4-80c8-63c06779f127 |
| `caption` | Add, format, or delete captions in Word | https://support.microsoft.com/en-us/word/add-format-or-delete-captions-in-word |
| `index` | Create and update an index in Word | https://support.microsoft.com/en-us/office/cc502c71-a605-41fd-9a02-cda9d14bf073 |
| `proofing` | Check grammar, spelling, and more in Word | https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word |
| `comments` | Using modern comments in Word | https://support.microsoft.com/zh-cn/word/using-modern-comments-in-word |
| `tracking` | Track changes in Word | https://support.microsoft.com/en-us/word/training/track-changes-in-word |
| `compare` | Compare document differences using the legal blackline option | https://support.microsoft.com/en-us/word/compare-document-differences-using-the-legal-blackline-option |
| `protect` | Make a document read-only in Word | https://support.microsoft.com/zh-tw/office/将文档设为只读-5c25909c-46d9-4eb0-9d1f-d072a560e340 |
| `view` | Use the Navigation pane in Word | https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word |
| `ruler` | Show the ruler | https://support.microsoft.com/zh-cn/word/training/show-the-ruler |
| `zoom` | Zoom in or out of a document | https://support.microsoft.com/zh-cn/excel/zoom-in-or-out-of-a-document-presentation-or-worksheet |

> 外部来源只登记交互规格与视觉思路；本轮不复制 Microsoft 图标 / 徽标 / 截图资产。许可清账与 NOTICE 合规化按任务书延后到单独一轮。
