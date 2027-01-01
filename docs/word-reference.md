# Word 参照表（只作选项卡划分与功能对照）

> 依据：Microsoft Word 桌面版（Microsoft 365 / Word 2021 Windows）的公开界面结构与用户文档。Word 在 TypeStory 中**只作两类参照**：
> 1. 选项卡与分组怎么分、控件怎么排（外壳骨架）；
> 2. 功能列表对照，帮助 v0.1.4 冻结"Word 必需交集"与"不能实现清单"。
>
> **功能枚举一律不向 Word 借。** TypeStory 的功能只从 Typst 语法能力面长出来（见 `docs/capability-map.md`）。本表既不表示已实现，也不表示已批准排期。

## 1. 外壳对照（v0.1.1 已冻结的 Ribbon 选项卡）

| TypeStory 选项卡 | Word 参照 | 分组与落地情况 | 状态 |
|---|---|---|---|
| 文件（Backstage） | File / Backstage | 信息（属性已点亮）、打开/保存/另存为（.typk 单文件已点亮）、其余服务与导出/更改文件类型占位 | v0.1.3 点亮 6 个归属位置，其余 `aria-disabled` 占位 |
| 开始 | Home | 剪贴板、字体、段落、样式 | 已落地 29 个文本/段落真实控件（v0.1.1 阶段二） |
| 插入 | Insert | 页面、表格、插图、链接、符号 | 已落地 12 项结构化按钮闭环（v0.1.2 阶段二） |
| 布局 | Layout | 页面设置（页边距/纸张布局/文档标题）、段落布局（include 源文件/多文件切换） | 已落地 5 个页面级控件（v0.1.3 阶段二） |
| 引用 | References | 目录、文献、交叉引用 | 已落地目录/脚注/标签/交叉引用按钮（v0.1.2 阶段二） |
| 审阅 | Review | 批注、修订 | 外壳占位，无功能按钮（v0.1.9） |
| 视图 | View | 视图模式、显示 | 外壳占位，无功能按钮（v0.1.4） |

> 参照说明：Word 的 Draw / Help / Acrobat 等上下文或加载项选项卡不纳入 TypeStory；TypeStory 不照搬 Word 的"字体对话框 / 段落对话框 / 样式窗格"控件细节。Typewave for Typst 的商店页仅作为"Word 式 Ribbon + 实时排版预览"产品形态旁证，不引用其代码或资产。

## 2. 功能列表对照（只作对照，不作功能清单）

| Word 功能 | Word 所在位置（参照） | 对应 Typst 能力面 | TypeStory 处理方向 | 状态 / 边界 |
|---|---|---|---|---|
| 撤销 / 重做 | 快速访问工具栏 / 开始 | Monaco canonical undo service | 复用底座 canonical source 撤销栈 | 已落地（开始 → 剪贴板组） |
| 字体、字号、字重、颜色、粗体、斜体、下划线、删除线、高亮、上下标、行内代码 | 开始 → 字体 | `#text` / `#set text` / `strong` / `emph` / `underline` / `strike` / `highlight` / `super` / `sub` / `raw` | 只写 Typst 语法补丁，不做 CSS 近似 | 已落地（v0.1.1 阶段二） |
| 段落对齐、缩进、行距、段距、列表 | 开始 → 段落 | `#align` / `#set par` / `list` / `enum` / `terms` | 同上；列表内缩进走 AST `indentList`，正文走 `indentLines` | 已落地（v0.1.1 阶段二） |
| 标题层级 / 正文样式 | 开始 → 样式 | `= `…`======` / `#set` 规则 | 不照搬 Word 样式模型；`.typstyle` 仅命名冻结 | 正文 + 标题 1–6 / 三类列表已落地；`.typstyle` 入口已预留 / 实现方案待逐条确认 |
| 页面大小、边距、方向、分栏 | 布局 → 页面设置 | `#set page(...)`、`columns` | 表单位于 Typst 语义之上；不用 CSS 页面布局 | v0.1.4 评估 |
| 表格 | 插入 → 表格 | Typst `table` / `grid` | 基础插入在 v0.1.1+ 候选；表设计层延后 | 表设计层入口已预留 / 待确认 |
| 图片、图形、形状 | 插入 → 插图 | `image`、`figure`、Typst 绘图 | 只做 Typst 源码补丁 | v0.1.1 候选 |
| 页眉页脚、页码 | 插入 → 页眉和页脚 | `#set page(header/ footer/ numbering)` | 属于页面设置语义 | v0.1.4 评估 |
| 目录、书签、交叉引用 | 引用 / 插入 | `outline`、`label`、`ref` | 底座大纲 / 引用辅助已存在 | v0.1.4 评估 |
| 脚注 / 尾注 | 引用 → 脚注 | Typst `footnote` | 能力面存在 | v0.1.4 评估 |
| 引文与参考文献 | 引用 → 引文与书目 | `cite` / `bibliography` / CSL | 底座已有 Citation Manager；Word 文献模型不照搬 | v0.1.4 评估 |
| 数学公式 | 插入 → 公式 | Typst math（`$...$`） | Typst 数学语义与 OMML 不同 | v0.2.0 入口已预留 / 待确认；docx 双向时按不能实现清单处理 |
| 查找 / 替换 | 开始 → 编辑 | 底座查找与 Monaco Source 查找 | 保留底座能力，不新增 CSS 层 | 底座已有 |
| 批注 | 审阅 → 批注 | 无 Typst 原生语法；sidecar 锚点 | 只存 source range + 源哈希 + 批注文本，不建第二模型 | v0.2.0 入口已预留 / 待确认 |
| 修订 / 修订模式 | 审阅 → 修订 | 无 Typst 原生语法 | 以"语法补丁提案"形式存 sidecar，接受/拒绝写回源码；无法等价 Word 修订标记 | 入口已预留 / 待确认；Word 式修订属于不能一一实现项 |
| 共享 / 协作批注 | 审阅 → 共享 | 未来同步层 | 不属于当前 v0.1.x 范围 | 未登记排期 |
| 打印 | 文件 → 打印 | 系统打印 / 导出 PDF | 由底座导出与系统能力承担 | `nativeDialogVerified=false` |
| 导出 PDF | 文件 → 导出 | Tinymist 编译产物（PDF） | 底座已有导出入口（原生菜单 / 工具） | 能力已核实；对话框人工验收 |
| 导出 PNG / SVG | Word 提供"另存为图片" | 编译页面 SVG 快照 | 底座已有导出入口 | 能力已核实；对话框人工验收 |
| 导出 / 导入 `.docx` | 文件 → 保存 / 打开 | 无原生对应；需要转换桥 | v0.1.6 双向转换（导入 + 导出，均带丢失清单） | 仅登记，本轮禁止实现 |
| 宏 / VBA / 加载项 | 开发工具 | 无对应 | 不实现 | 不能实现清单候选 |
| 邮件合并 / 域代码 | 邮件 / 插入 | 无对应 | 不实现；v0.1.4 写入不能实现清单 | 不能实现清单候选 |

## 3. "不能实现清单"预登记（v0.1.4 正式冻结）

以下为 Word 特性在"Typst 语法唯一真源、不做第二套排版引擎"下的预登记不可等价项；在 v0.1.4 逐条核对前只作预登记，不写进 Release 承诺：

1. **Word 式修订（Track Changes）的逐字符作者 / 时间颜色渲染**：Typst 编译结果不表达 revision metadata；TypeStory 只能以 sidecar 提案方式做接受/拒绝，不能等价 Word 的原文内联修订显示。
2. **OMML 原生公式与 Word 公式编辑器的双向无损转换**：Typst 数学与 OMML 结构并非一一对应，需转换桥且必有丢失列表。
3. **Word 域代码（Field codes）与动态域**：Typst 无等价物。
4. **VBA 宏、加载项、ActiveX 控件**：不执行、不引入。
5. **SmartArt / WordArt / 主题形状布局**：Typst 绘图可近似但非等价。
6. **逐像素 docx 页面保真**：排版引擎不同（Word vs Typst），只承诺结构与内容映射，不承诺像素级一致。
7. **Word 样式模型的直接映射**：TypeStory 走 Typst 函数 / show-set / 未来 `.typstyle`，不复制 Word 样式层级语义。

## 4. 引用与边界

- Word 是 Microsoft Corporation 的商标与产品；本仓库不包含任何 Microsoft 资产或代码。
- 本表只作产品对照，不构成对任何 Word 功能已实现、已排期或已批准的承诺。
- 所有 TypeStory 能力状态以 `docs/capability-map.md` 为准，版本顺序以 `docs/roadmap.md` 为准。
