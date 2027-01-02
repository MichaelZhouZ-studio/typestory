# TypeStory 能力面映射（v0.1.3 五列台账 · 能力面全集闭合定稿）

> 上位集 = **图纸 A（Typst 语法能力面）∩ 图纸 B（Word 选项卡划分与排布范式）**：先有语法能力，再有编辑面节点，最后才有按钮 / 对话框 / 快捷键。Word 只用于选项卡分组与排布参照，不用来枚举功能；不满足四条取舍判据的不放假按钮，逐条给出不能实现原因与归属轮次。
>
> 真源规则：Typst 语法是唯一真源；编译结果是唯一视觉真源；编辑动作落成语法补丁；不维护第二份富文本模型，不做第二套 CSS 排版引擎；`state` 私有数据只存审阅 / 批注 / 偏好。
>
> **v0.1.4 进度（交集状态更新）**：本轮以已收口的 11 张 Word 打叉截图（`docs/word-exclusions.md`）与闭合后的本表为输入，产出 `docs/word-feature-coverage.md`（Word 必需交集逐项状态 + 不能实现清单）；打叉项不进入本表，未落地交集项均写明归属轮次或待用户拍板，不新增按钮、不改 7 选项卡。
>
> **v0.1.5 进度（基础编辑体验收口）**：阶段一（白名单批准回填 + 显示 / 导航 / 诊断层）与阶段二（编辑动作层）均已完成。阶段二落地：① 剪贴板按钮（粘贴 / 剪切 / 复制）——粘贴读主进程全负载（自有 MIME 携带 Typst 源），自有源按语法补丁原样落盘（保格式），外部纯文本降级为转义文本；② 查找替换——编辑面查找替换面板（Ctrl+F / Ctrl+H），匹配基于源码文本但用户不接触源码，替换经 `validateDocumentSourceCommandCandidate → applySourceCommandPlanPreservingSelection` 唯一通路落成语法补丁并增量重编译，**不把 `.typ` 源码面板当查找界面**，正则 / 全字匹配按四条取舍判据归入不能实现清单；③ 撤销栈显式化——按钮态回显 `canUndo` / `canRedo`（Monaco undo-redo service 反查），重做恢复同一结果且选区保持；保存走主进程原子写回，不清空撤销栈（与 Word 语义一致）；④ 导出体验收口——Backstage 导出槽位「创建 PDF/XPS 文档」点亮（v0.1.5），打开既有导出对话框；快速导出不静默覆盖（自动追加 `-1` / `-2` 序号），导出走草稿映射不污染原 `.typk`；提示文案中文；显式目标路径的覆盖确认由系统对话框承担（`nativeDialogVerified=false` 人工项如实保留）。开始选项卡剪贴板组 29 → 33 控件；7 选项卡名称与顺序未变；无第二模型 / 第二套排版引擎。
>
> **v0.1.3 进度（能力面全集闭合定稿）**：阶段一落地 `.typk` 单文件全生命周期（文件关联、C 盘内部临时工作区、原子写回同一文件、私有 sidecar 标准项目文件、Backstage 归属位置点亮）；阶段二落地页面级按钮（页边距 / 纸张布局 / 文档标题 / include 源文件 / 多文件切换）并按图纸拼图判据排布至「布局」选项卡；自定义包块 / `#show` / `#let` / 脚本 / 数据加载 / 块级代码统一登记为**能力面源码入口（高级/需要时）**，不伪装成按钮。以下五列台账覆盖 Typst 语法能力面全集，未落地项逐条写明不能实现原因与归属轮次，Word 必需交集待判项明确交由 v0.1.4；`docs/word-exclusions.md` 打叉项不进入本表。
>
> **v0.1.2 进度**：阶段一（外壳归位 / classic 皮肤 / 原子化复用 / 字体枚举 / 卡片骨架）与阶段二（结构化元素按钮）均已完成；下表「已落地（v0.1.2 阶段二）」行为插入 / 引用选项卡的结构化按钮（表格、插图、题注、公式、脚注、链接、标签、交叉引用、目录），全部经 `preparePureSyntaxCommand → validateDocumentSourceCommandCandidate → applySourceCommandPlanPreservingSelection` 唯一通路落成语法补丁，按钮态由 `inspectTypstTextContext` 从源码反查（含 `imageWidth` / `tableColumns` / `figureCaption` 反查）。
>
> v0.1.1 阶段二已落地「开始」选项卡的文本 / 段落类按钮（共 29 个控件），每个按钮发出 `TypeStoryRibbonCommand`，由编辑面经 `executeSourceCommand` 或 `preparePureSyntaxCommand → validateDocumentSourceCommandCandidate → applySourceCommandPlanPreservingSelection` 落成语法补丁并增量重编译；按钮态由 `inspectTypstTextContext` 从 Typst 源码反查。

| 能力面 | 编辑面节点 | 按钮·对话框·快捷键 | 状态 | 不能实现原因 |
|---|---|---|---|---|
| 正文文本 | 编译页面 `foreignObject` 文本节点 + `document-input-bridge` 输入桥 | 无（页面直接输入/选字）；`Ctrl/Cmd+Z` / `Shift+Ctrl/Cmd+Z` 走 Monaco undo | 已核实（底座）；v0.1.0 端到端已验点选改字 → 语法补丁 | — |
| 标题 / 小节（`=`…`=====`） | 标题块节点、`source lens` 结构入口 | 开始 → 样式组：`ts-cmd-style`（正文 / 标题 1–6 / 三类列表）、`ts-cmd-heading-1..3`；`setHeading1..6` / `setParagraph` 语法补丁 | 已落地（v0.1.1 阶段二） | — |
| 段落与段落切换 | 段落文本节点、Edit 模式 `~` → `\n\n` 收口 | Enter（段落）/ `Shift+Enter`（换行）；样式组「正文」=`setParagraph` | 已核实（底座契约）+ 已落地样式入口 | — |
| 粗体 / 斜体 / 行内代码等行内样式 | 文本 range 节点（`strong` / `emph` / `raw`） | 开始 → 字体组：`ts-cmd-bold` / `italic` / `underline` / `strike` / `highlight` / `raw` / `superscript` / `subscript`；`toggle*` AST 语法补丁；原生 `Ctrl/Cmd+B` / `I` 保留 | 已落地（v0.1.1 阶段二） | — |
| 列表（无序 / 有序 / 术语表） | 列表容器节点 + 列表项节点 | 开始 → 段落组：`ts-cmd-bullet-list` / `numbered-list` / `indent-increase` / `indent-decrease`；样式组术语列表；`set*List` / `indentList` / `outdentList` / `indentLines` / `outdentLines` | 已落地（v0.1.1 阶段二） | — |
| 对齐 / 缩进 / 行距 / 段距 | 段落块节点 | 开始 → 段落组：`ts-cmd-align-left/center/right/justify`、`ts-cmd-indent-increase/decrease`、`ts-cmd-line-spacing`、`ts-cmd-paragraph-spacing`；`#align(...)` / `#set par(...)` 纯函数语法补丁 | 已落地（v0.1.1 阶段二） | — |
| 链接 / 标签（`<label>`） | 链接节点、reference 节点 | 插入 → 链接组：`ts-cmd-insert-link`（`#link("https://")[文本]`）；引用 → 文献组：`ts-cmd-insert-label`（`<label>`）；`@` 触发 Lens（底座既有） | 已落地（v0.1.2 阶段二） | — |
| 图片 / 图形 | 图片块节点、资源文件 | 插入 → 插图组：`ts-cmd-insert-image`（路径输入 + 宽度下拉 → `#image("path", width: W%)`）、`ts-cmd-image-width-set`（改写已有 `width:`）、表格编辑入口旁的题注 `ts-cmd-insert-caption`（`#figure([...], caption: [...])`，references 选项卡）；拖入/粘贴路径已由底座支持 | 已落地（v0.1.2 阶段二） | 复杂图形（形状绘制）非 Typst 原生对象，不按钮化 |
| 表格 | 表格块节点、单元格节点 | 插入 → 表格组：`ts-cmd-insert-table`（3×3 `#table(columns: 3, stroke: 0.5pt, [Cell]×9)`）、`ts-cmd-edit-table`（打开底座表格编辑器）、`ts-cmd-table-columns`（等宽/首列加宽/末列加宽 → `columns: (2fr, 1fr, ...)` 列轨改写）；单元格原地编辑与跨格选区由底座表格编辑器承担（`TableSpreadsheetGrid` / `createTableCellRange` / `dragSelection`） | 已落地（v0.1.2 阶段二） | 列宽拖拽为会话局部展示（`columnTrackOrigins`），不落源码；复杂合并/边线设计层延后，超出本轮能力面 |
| 数学公式（行内 / 块） | 公式节点、Math Lens（数学输入浮层） | 插入 → 符号组：`ts-cmd-insert-math-inline`（`$x$`）/ `ts-cmd-insert-math-block`（`$ x $`）；`$` 触发局部 Lens（底座既有） | 已落地（v0.1.2 阶段二） | 理科特色（公式编辑器面板）归 v0.2.0 特色线，入口预留 |
| 代码块 / raw | raw 块节点、语言高亮 | 源码入口（自定义包块 / `#show` / `#let` / 脚本 / 数据加载）与插入组；行内 `raw` 按钮已在字体组落地 | 仅登记（块级未落地） | 块级代码按 v0.1.2 P0-7 登记为 **v0.1.3 能力面源码入口**，本轮不实现 |
| 引用 / 参考文献（`cite` / `bibliography`） | 引用节点、文献库配置节点、Citation Manager | 待 v0.1.4 评估：引用选项卡；管理器为底座高级能力 | 仅登记（底座已有输入辅助） | Word 与 Typst 文献模型不同，Word 必需交集与不能实现清单在 v0.1.4 冻结；`cite`/`bibliography` 未按钮化 |
| 脚注 | 脚注节点 | 引用 → 文献组：`ts-cmd-insert-footnote`（`#footnote[Note]`） | 已落地（v0.1.2 阶段二） | — |
| 交叉引用 / 目录（outline） | reference / outline 节点、大纲视图 | 引用 → 交叉引用组：`ts-cmd-insert-reference`（`@label`，配合 `ts-cmd-insert-label`）；目录 → 目录组：`ts-cmd-insert-toc`（`#outline()`） | 已落地（v0.1.2 阶段二） | — |
| 页面设置（纸张 / 边距 / 页边距可视化） | 页面节点、Preamble Area（前导源码区） | 待 v0.1.4：布局选项卡；`Ctrl/Cmd+P` 前导源码区（底座） | 仅登记（页面设置由 Typst `#set page` 表达） | v0.1.1 不新增选项卡；不用第二套 CSS 页面布局，只能在 Typst 源码语义内提供表单，归属 v0.1.4 |
| 分页 / 分栏 / 页眉页脚 | 页面节点、`set page` 块 | 待 v0.1.4：布局选项卡 | 仅登记 | 同上；布局选项卡整体归属 v0.1.4 |
| 字体 / 字号 / 字重 / 颜色 / 高亮 | 文本 range 节点、`#text` / `#set text` 块 | 开始 → 字体组：`ts-cmd-font-family` / `font-size` / `font-weight` / `text-color` / `highlight`；`#text(font, size, weight, fill)` 与 `setTextColor` AST 语法补丁 | 已落地（v0.1.1 阶段二；v0.1.2 更正数据与呈现象） | 不改 Tylina 原生字体通路；v0.1.2 起字体下拉数据源为 FontBook（`tinymist.getResources(/fonts)` → `normalizeFontResource`），字色按钮收敛到底座 `TextColorControl` 原子；字体嵌入设置页属 v0.2.0 特色，入口已预留 / 实现方案待逐条确认 |
| 撤销 / 重做 / 全选（Ribbon 入口） | Monaco canonical model undo service（Tylina 现有） | 开始 → 剪贴板组：`ts-cmd-undo` / `redo` / `select-all`；复用底座命令通道，不另建快照栈；v0.1.5 起按钮态回显 `canUndo` / `canRedo`（aria-disabled），`Ctrl+S / Ctrl+F / Ctrl+H` 全局绑定，`Ctrl+Z / Ctrl+Y` 编辑面外兜底 | 已落地（v0.1.1 阶段二；v0.1.5 阶段二撤销栈显式化） | 不另建独立文档快照栈；保存走主进程原子写回，不清空撤销栈（与 Word 一致） |
| 样式包（`.typstyle`） | 样式包引用节点 | 无（本轮仅命名） | 入口已预留 / 实现方案待逐条确认 | 本轮禁止实现；语义与打包格式尚未逐条确认 |
| 审阅 / 批注 / 修订 | 批注锚点（sidecar range + 源哈希）、修订提案（source patch） | 待 v0.2.0：审阅选项卡；批注/修订按钮不填 | 入口已预留 / 实现方案待逐条确认 | 不得存储第二份文档模型；只存 source offset/哈希与语法补丁，完整方案见 A0 报告 |
| 撤销 / 重做 | Monaco canonical model undo service（Tylina 现有） | 原生 `Ctrl/Cmd+Z` / `Shift+Ctrl/Cmd+Z` / `Ctrl+Y`（底座）；v0.1.5 起编辑面外由全局绑定兜底（`use-standard-shortcuts.ts`） | 已核实（底座实现）；v0.1.5 阶段二收口兜底通路 | 不另建独立文档快照栈；若需跨文档级审阅回退，复用同一 source repository 事务 |
| 全局查找 / 替换 | 文本 range（结果映射到编辑面渲染坐标） | 编辑面查找替换面板：`Ctrl+F` 查找 / `Ctrl+H` 替换；结果在编辑面高亮定位，替换 / 全部替换经 `validateDocumentSourceCommandCandidate → applySourceCommandPlanPreservingSelection` 落成语法补丁并增量重编译 | 已落地（v0.1.5 阶段二） | 匹配基于源码文本但用户不接触源码；**不把 `.typ` 源码面板当查找界面**；正则 / 全字匹配按四条取舍判据判④非基础必需，归入 `word-feature-coverage.md` 不能实现清单；跨 `.typk` 保存边界的替换不自动重放（保存后撤销栈保留，与 Word 一致） |
| 源码面板（Split / Source） | Split 左 Monaco / Source Lens / Preamble | 高级入口（需显式进入；不放入 Ribbon 主路径） | 已核实（底座）；v0.1.0 未完全降级为隐藏 | 降级为“高级 / 需要时”的薄层改动在后续版本逐条确认；不删除其精细控制能力 |
| 复制 / 剪切 / 粘贴（保格式） | 选区 range + 系统剪贴板（自有 MIME 携带 Typst 源） | 开始 → 剪贴板组：`ts-cmd-paste` / `cut` / `copy`（v0.1.5 阶段二）；`Ctrl+V` 原生粘贴事件通路保留（底座） | 已落地（v0.1.5 阶段二） | 自有源 = 语法补丁原样落盘（保格式）；跨应用纯文本粘贴降级为转义文本；粘贴按钮读主进程全负载（`contentImport.readClipboard`），不新增第二剪贴板模型 |
| 导出 PDF | 编译结果导出 | Backstage → 导出 →「创建 PDF/XPS 文档」（v0.1.5 点亮）→ 既有导出对话框；快速导出走草稿目录 + 自动序号不静默覆盖 | 已落地（v0.1.5 阶段二收口；能力自 v0.1.0 保留） | 显式目标路径的覆盖确认由系统保存对话框承担：`nativeDialogVerified=false` 人工验收项如实保留；XPS 仍在不能实现清单（`word-feature-coverage.md`） |
| 导出 PNG / SVG | 页面导出 | 底座既有工具视图 / 原生菜单 | 已核实（底座能力）；原生对话框人工验收 | `nativeDialogVerified=false`；本轮不新增 Ribbon 按钮 |
| 单文件容器 `.typk` 打开 / 保存 | 单文件 → 内部临时工作区 → 写回同一 `.typk` | 待 v0.1.3：文件 Backstage“打开/保存/另存为”默认面向单个 `.typk` | 仅登记（产品硬红线）；本轮只给 A0 方案 | 本轮禁止实现双击打开；目录选择器不得作为普通用户默认打开路径 |
| docx 导入 / 导出 | 文档转换桥（非编辑面模型） | 待 v0.1.6：文件 → 导入/导出 `.docx` | 仅登记；方案未冻结 | 本轮禁止实现；Word 与 Typst 无一一对应，v0.1.4 先冻结必需交集与不能实现清单 |
| 模板 / 模板库 | 模板选择器、模板预览 | 底座既有模板库入口；Backstage“新建”占位 | 已核实（底座）；Ribbon 不填按钮 | — |
| 语言 / 主题浅深跟随系统 | 应用设置、`data-theme` | 底座设置页 / 外观偏好；Ribbon 不填按钮 | 已核实（底座）；v0.1.0 端到端已验三态切换 | 不改 Typst 页面自身颜色定义 |
| 单实例与文件转发 | Electron `requestSingleInstanceLock` | 双击文件（或命令行传入文件）转发到首个实例 | 已核实（底座）；v0.1.0 端到端已验 | — |
| 自动更新检查 | 关于页 + 更新通知 | 手动检查；清单走 Release 资产通道 | 已核实（底座 + TypeStory 端点和清单） | 只做链接式更新通知，不自动下载执行安装包；`nativeDialogVerified=false` 不涉及 |

## 状态词约定

- **已落地（v0.1.2 阶段二）**：TypeStory 插入 / 引用选项卡已有真实结构化按钮，经唯一语法补丁通路执行并通过闭环断言（语法补丁 → 真实渲染 → 源码反查 → 按钮态回显），并覆盖 2 皮肤 × 3 模式组合下的按钮态与图标可读。
- **已核实（底座）**：Tylina v0.15.2 源码已有实现，且已被本轮报告 / 端到端证据确认；不表示已经做成 TypeStory Ribbon 按钮。
- **仅登记**：本轮只在此表占位，无 TypeStory 新实现。
- **入口已预留 / 实现方案待逐条确认**：路线图特色波次占位，不代表已批准方案。
- **不能实现原因**：记录硬约束或边界；`—` 表示当前无已知硬障碍，不表示已排期。

## v0.1.3 阶段一/二闭合条目

| 能力面 | 编辑面节点 | 按钮·对话框·快捷键 | 状态 | 不能实现原因 |
|---|---|---|---|---|
| `.typk` 单文件容器与私有元数据 | `.typ` 源码 + 标准项目文件 `project/.typestory/state.json` | `.typk` 双击文件关联、启动参数/单实例转发、Backstage 打开/保存/另存为/属性 | 已落地（v0.1.3 阶段一） | 临时工作区仅内部实现，对用户完全不可见；`nativeDialogVerified=false` |
| 页面设置（纸张 / 边距 / 文档标题） | `#set page(...)` / `#set document(title: ...)` | 布局 → 页面设置：`ts-cmd-page-margin` / `ts-cmd-page-layout` / `ts-cmd-doc-title` | 已落地（v0.1.3 阶段二） | 排版仍由 Typst 编译结果唯一决定，无第二套 CSS 页面布局 |
| 多文件与 include 源文件编辑 | `#include "<path>"` + 同 `.typk` 内其他 `.typ` 文件 | 布局 → 段落布局：`ts-cmd-insert-include` / `ts-cmd-switch-file` | 已落地（v0.1.3 阶段二） | 只在同一单文件的内部临时工作区内切换，不暴露文件夹工作区 |
| 自定义包块 / `#show` / `#let` / 脚本 / 数据加载 / 块级代码 | Typst 模块源码 | **能力面源码入口（高级/需要时）**：Split / Source Lens / Preamble Area / 快捷键；不伪装成 Ribbon 按钮 | 仅留源码入口（v0.1.3 登记） | 普通用户默认路径不接触源码；按 A0 第 3 问结论保留精细控制能力 |

## v0.1.2 阶段一更正说明

- 字体枚举：`FONT_FAMILIES` 静态表降级为 FontBook 未返回时的兜底；真实数据源为 `TypeStoryRibbonState.fontFamilies`（`use-typestory-ribbon.ts` 经 `tinymist.getResources(/fonts)` + `normalizeFontResource` 回填）。
- 颜色控件：Ribbon 字色按钮与选区工具条共用同一 `TextColorControl` 原子（`packages/editor/src/document/text-color-control.tsx`），不存在第二套取色实现。
- 块级代码：不属本轮，登记为 v0.1.3 能力面源码入口。

## v0.1.6 步骤 3 闭合条目

| 能力面 | 编辑面节点 | 按钮·对话框·快捷键 | 状态 | 不能实现原因 |
|---|---|---|---|---|
| 分页与空白页 | `#pagebreak()`（两个非 weak 分页符之间即一页空白页） | 插入 → 页面：`ts-cmd-page-break` / `ts-cmd-blank-page` | 已落地（v0.1.6 步骤 3） | 分节符本轮不接；分页位置仍由 Typst 编译结果唯一决定 |
| 分栏与分栏符 | `#set page(columns: ...)` / `#colbreak()` | 布局 → 页面设置：`ts-cmd-columns` / `ts-cmd-breaks` | 已落地（v0.1.6 步骤 3） | 栏内平衡与跨栏对象位置不接 |
| 页码 | `#set page(numbering: ...)` | 插入 → 页眉和页脚：`ts-cmd-page-number` | 已落地（v0.1.6 步骤 3） | 页眉 / 页脚模板库本轮不接；`none` 表示取消页码 |
| 字号步进 | `#text(size: ...)` 包住选区 | 开始 → 字体：`ts-cmd-font-grow` / `ts-cmd-font-shrink` | 已落地（v0.1.6 步骤 3） | 需选区；到达 10pt / 36pt 边界时只提示、不写补丁 |
| 段落缩进与段前段后 | `#block(inset: (left/right: ...))` / `#block(above/below: ...)` | 布局 → 段落：`ts-cmd-indent-left` / `ts-cmd-indent-right` / `ts-cmd-space-before` / `ts-cmd-space-after` | 已落地（v0.1.6 步骤 3） | 已在 `#block` 内时合并参数而非嵌套；不做 Word 式段落对话框 |
| 交叉引用目标选择 | `@label`（目标列表从当前源码 `<label>` 反查） | 插入 → 链接：`ts-cmd-cross-reference-insert` | 已落地（v0.1.6 步骤 3） | 无标签时禁用并说明原因；不建第二份文档模型 |
| 查找与替换入口 | 底座 `useDocumentFind` 面板（替换走唯一 `SourceCommandPlan` 通路） | 开始 → 编辑：`ts-cmd-find` / `ts-cmd-replace` | 已落地（v0.1.6 步骤 3） | 正则 / 全字匹配仍不采用；查找只呈现、不产生补丁 |
| 清除格式 | — | 开始 → 字体：`clear-formatting` 保持非交互占位 | 未点亮 | 底座 `SourceCommandKind` 无可信等价 AST 命令；自写拆包会引入第二套格式语义 |
| 符号面板 | 底座符号面板（走 Monaco 文本编辑，非唯一补丁通路） | 插入 → 符号：`symbol` 保持非交互占位 | 未点亮 | 自写第二套符号面板违反「同一能力禁止两套实现」 |
