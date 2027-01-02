# TypeStory v0.1.6 重建原子台账

> 状态：小样本关卡已通过；全量拆解已展开。小样本 10 条不计入覆盖度。
> 真源边界：Typst 语法与编译结果保持唯一真源；本文件只拆解和登记，不证明运行时功能已经点亮。
> 参考来源：`Explosion-Scratch/typst-wysiwyg` README（https://github.com/Explosion-Scratch/typst-wysiwyg#readme ，功能清单）；Tylina v0.15.2 底座与既有四本台账。
> 许可口径：逐条登记来源；参考项目仅登记功能与视觉思路，不复制代码或资产。许可清账与 NOTICE 合规化按任务书延后到单独一轮。

## 1. 小样本关卡

字段顺序固定为：原子 ID / 名称 / 来源 / 类型 / 触发条件 / 输入（语法、选区）/ 输出（新语法或 UI 状态）/ 依赖 / 可挂接位置 / 许可与来源登记 / 状态 / 不采用原因。`—` 只表示该字段无额外限制，不表示缺漏。

| 原子 ID | 名称 | 来源 | 类型 | 触发条件 | 输入（语法、选区） | 输出（新语法或 UI 状态） | 依赖 | 可挂接位置 | 许可与来源登记 | 状态 | 不采用原因 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `RA-S01` | 自定义包块编辑 | README「Custom Typst blocks」 | 编辑面节点 / 选区行为 | 命中真实编译的包输出 | 含 `#import` 的 Typst 源码；provider 返回的选区 | 原源码保持；可视化选区或高级源码入口 | Typst 编译与 source mapping；`document-editing-core` | document-surface / source-lens | README 功能思路；Tylina MIT；不复制参考代码 | 待匹配 | — |
| `RA-S02` | 两端对齐与分页 | README「Text with proper justification and page breaks」 | 文本排版 / 页面状态 | 正文输入与重编译 | 正文、段落选区 | 真实编译页面；分页位置；不新建 CSS 排版层 | Typst 编译器；增量渲染 | document-surface | README 功能思路；Tylina/Tinymist 既有编译通路 | 已挂接（底座复核） | — |
| `RA-S03` | 插图与题注 | README「Figures, captions」 | 按钮 / 输入 / 语法变换 | 插入图片或编辑 figure | 图片路径、宽度、题注；当前选区 | `#image` / `#figure(caption:)` 语法补丁与按钮态 | `insertImage` / `insertFigureCaption`；`inspectTypstTextContext` | main-ribbon:insert / references | README 功能思路；TypeStory 既有 `ribbon-structured-controls` | 已挂接（既有 28 原子复核） | — |
| `RA-S04` | 表格编辑界面 | README「Tables (with better editing UI)」 | 对话框 / 网格 / 拖拽 / 选区 | 插入表格或激活完整表格 | 行列尺寸或 provider 确认的表格选区 | 原生 `table` 语法补丁；单元格与跨格选区状态 | `TableEditorModal`、`TableSpreadsheetGrid`、表格 history | main-ribbon:insert / editor:table-modal | README 功能思路；Tylina MIT；禁止第二套表格模型 | 已挂接（既有底座复核） | — |
| `RA-S05` | 行内与块级公式 | README「Equations」 | 菜单项 / 快捷键 / 局部编辑面 | 插入公式或 `$` 触发 | 当前选区与公式源码 | `$...$` / `$ ... $` 语法补丁；Math Lens 状态 | `createInsertMenuEdit`；真实 Typst 编译 | main-ribbon:insert / source-lens | README 功能思路；Tylina MIT | 已挂接（基础插入复核） | — |
| `RA-S06` | includes 源文件直达编辑 | README「Includes」 | 多文件切换 / 编辑导航 | 激活 include 或切换包内文件 | 包内相对路径、当前文件选区 | 活动文件 UI 状态；目标文件仍是 Typst 真源 | `.typk` 文件清单；Monaco source repository | main-ribbon:layout / source-lens | README 功能思路；既有 `insertInclude` / `switch-file` | 已挂接（既有能力复核） | — |
| `RA-S07` | 参考文献与目录 | README「Bibliographies and tables of contents」 | 插入命令 / 编译投影 | 插入目录或处理 bibliography | 当前选区；文献库是否存在尚待核查 | `#outline()` 补丁；书目能力只登记不臆造 | `createInsertMenuEdit('outline')`；Typst bibliography | main-ribbon:references | README 功能思路；目录已挂接，文献库待拍板 | 待匹配（目录已挂接） | 引文管理器 / APA / 书目按既有 §3 待用户拍板 |
| `RA-S08` | 引文与键建议 | README「Citations (plus suggestions for their keys)」 | 输入建议 / 命令 | 输入 `@` 或插入引文 | 当前源码选区；文献键候选 | 建议列表；引文语法补丁（待匹配） | Tinymist completion；文献库 | source-lens / main-ribbon:references | README 功能思路；Tinymist Apache-2.0 | 待匹配 | 引文管理器按既有 §3 待用户拍板，不新增假入口 |
| `RA-S09` | 脚注插入与编辑 | README「Footnotes and editing them」 | 菜单项 / 选区编辑 | 插入或激活脚注 | 当前选区、脚注正文 | `#footnote[...]` 语法补丁；真实渲染 | `createInsertMenuEdit('footnote')`；唯一补丁通路 | main-ribbon:references / document-surface | README 功能思路；Tylina MIT | 已挂接（既有能力复核） | — |
| `RA-S10` | 多栏文本 | README「Multiple columned text」 | 页面设置 / 语法变换 | 页面分栏命令 | 页面或栏目选区、栏数 | 候选 Typst 分栏语法补丁（须 provider 验证） | Typst `columns` / `colbreak` 能力；`#set page` 既有通路 | main-ribbon:layout | README 功能思路；Typst 官方语法待步骤 2 登记出处 | 待匹配 | — |

### 小样本四项检查

- 字段齐全率：10/10 行均含 12 个必填字段，表头与逐行单元格数由门禁脚本检查。
- 来源登记：10/10 行均含 README 功能清单来源；挂接到底座或既有能力的行另登记底座 / TypeStory 来源。
- 无臆造功能：目录、公式、脚注、表格等只按 README 与仓库既有证据登记；多栏、引文建议仍标「待匹配」，未把候选能力写成已实现。
- 无台账冲突：样本只引用既有 `document-editing-core`、`ribbon-structured-controls`、`.typk` 与唯一语法补丁通路；没有新增第二套等价原子。

## 2. 全量原子清单

README 功能清单覆盖度：30/30（每个功能均有独立 `RA-*` 条目；导出三种格式、页边距 / 页面布局 / 文档标题分别拆开，避免合并项虚增或漏项）。底座与积木覆盖 `TY-*` / `PK-*`；既有 28 枚功能原子以 `TS-*` 复核，不重复造原子。

### 2.1 参考项目 README 全量 30 项

| 原子 ID | 名称 | 来源 | 类型 | 触发条件 | 输入（语法、选区） | 输出（新语法或 UI 状态） | 依赖 | 可挂接位置 | 许可与来源登记 | 状态 | 不采用原因 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `RA-001` | 自定义包块 | https://github.com/Explosion-Scratch/typst-wysiwyg#readme 功能清单 | 编辑面 / 选区 | 命中包生成内容 | Typst import 与 provider 选区 | 原源码；选区或高级源码入口 | 真实编译与 mapping | document-surface | README 登记；不复制代码 / 资产，许可清账延后 | 待匹配 | — |
| `RA-002` | 两端对齐与分页 | 同上 README「justification and page breaks」 | 文本排版 | 输入与重编译 | 正文与段落选区 | 真实编译页面 | Typst/Tinymist | document-surface | README + Tylina MIT | 已挂接（底座编译） | — |
| `RA-003` | 插图与题注 | 同上 README「Figures, captions」 | 按钮 / 输入 | 插图或题注命令 | 路径、宽度、题注、选区 | `#image` / `#figure` 补丁 | `createTypstImageInsertion`、唯一命令通路 | main-ribbon:insert / references | README + Tylina MIT + TypeStory BSL | 已挂接（TS-004） | — |
| `RA-004` | 表格编辑 | 同上 README「Tables」 | 网格 / 对话框 / 拖拽 | 插入或激活表格 | 表格选区、单元格草稿 | 原生 table 补丁；网格状态 | `TableEditorModal` | main-ribbon:insert / editor:table-modal | README + Tylina MIT | 已挂接（TY-008–014） | — |
| `RA-005` | 公式 | 同上 README「Equations」 | 菜单 / Lens | 插入公式或 `$` | 公式源码、选区 | 行内 / 块级公式补丁 | `createInsertMenuEdit`、Math Lens | main-ribbon:insert / source-lens | README + Tylina MIT | 已挂接（基础插入） | — |
| `RA-006` | includes 编辑 | 同上 README「Includes」 | 文件导航 | include 或切换文件 | 包内路径与选区 | 活动文件 UI 状态 | `.typk` 清单、Monaco repository | main-ribbon:layout | README + TypeStory BSL | 已挂接（TS-005） | — |
| `RA-007` | 参考文献与目录 | 同上 README | 插入 / 文献数据 | 插入目录或书目 | 当前选区、文献库 | outline 补丁；书目待匹配 | insert-menu、Typst bibliography | main-ribbon:references | README + Tylina MIT | 待匹配（目录已挂接） | 引文管理器 / APA / 书目待用户拍板 |
| `RA-008` | 引文键建议 | 同上 README | 自动补全 | 输入 `@` | 源码位置与文献键 | 建议列表；cite 补丁 | Tinymist completion、文献库 | source-lens | README + Tinymist Apache-2.0 | 待匹配 | 引文管理功能待用户拍板 |
| `RA-009` | 脚注 | 同上 README | 菜单 / 选区 | 插入或编辑脚注 | 选区与脚注正文 | `#footnote` 补丁 | insert-menu、唯一补丁通路 | main-ribbon:references | README + Tylina MIT | 已挂接（TS-004） | — |
| `RA-010` | 多栏文本 | 同上 README | 页面设置 | 分栏命令 | 栏数、页面选区 | Typst 分栏补丁 | `#set page` / `colbreak` | main-ribbon:layout | README + Typst 官方语法待步骤 2 核查 | 待匹配 | — |
| `RA-011` | 粘贴插图与可视化缩放 | 同上 README | 剪贴板 / 拖拽 | 粘贴图片或调整尺寸 | 图片 bytes、目标选区、宽度 | 资源 + `#image(width:)` 补丁 | `extractClipboardImage`、`createTypstImageInsertion` | document-surface / main-ribbon:insert | README + Tylina MIT | 待匹配（底座积木已登记） | — |
| `RA-012` | 标准文本快捷键 | 同上 README | 快捷键 | 文本编辑键位 | 键盘事件、当前选区 | 导航 / 删除 / 撤销状态 | `useStandardShortcuts`、Monaco | editor:window-keydown | README + Tylina MIT + TypeStory BSL | 已挂接（TS-013） | — |
| `RA-013` | 多文件与指定预览 | 同上 README | 文件切换 | 选择包内文件 | 包内路径 | main / active 文件状态 | `.typk` 文件清单与编译会话 | main-ribbon:layout | README + TypeStory BSL | 已挂接（TS-005 / TS-006） | — |
| `RA-014` | 导出 PNG | 同上 README「Exporting PNG, SVG, PDF」 | 导出命令 | 选择 PNG | 当前 canonical workspace、页范围 | PNG bytes 与导出状态 | Tinymist export | backstage:export / editor:export-modal | README + Tinymist Apache-2.0 | 已挂接（底座导出） | — |
| `RA-015` | 导出 SVG | 同上 README | 导出命令 | 选择 SVG | 当前 workspace、页范围 | SVG bytes 与导出状态 | Tinymist export | backstage:export / editor:export-modal | README + Tinymist Apache-2.0 | 已挂接（底座导出） | — |
| `RA-016` | 导出 PDF | 同上 README | 导出命令 | 创建 PDF | 当前 workspace、目标路径 | PDF bytes；中文状态 | `useExportController`、主进程写入 | backstage:export:create-pdf-xps | README + Tinymist Apache-2.0 + TypeStory BSL | 已挂接（TS-017） | — |
| `RA-017` | Tinymist LSP | 同上 README | 语言服务 | 高级源码编辑 / 编译 | 文档 sync 与 LSP 请求 | completion、诊断、语义查询 | Tinymist sidecar | source-lens / main | README + Tinymist Apache-2.0 | 已挂接（底座） | — |
| `RA-018` | 增量渲染 | 同上 README | 编译渲染 | 源码 revision 变化 | 最新 workspace 快照 | 增量 SVG 与最近成功帧 | typst.ts / Tinymist preview | document-surface | README + Tinymist / typst.ts Apache-2.0 | 已挂接（TS-002） | — |
| `RA-019` | 页面缩略图 | 同上 README | 导航视图 | 打开导航窗格并选缩略图 | 当前成功编译页 | 页面 PNG 与活动页状态 | `SlidesSidebar`、render session | app-surface:ts-nav-pane | README + Tylina MIT | 已挂接（TS-012） | — |
| `RA-020` | 富错误与隐含标签补全 | 同上 README「Rich errors」 | 诊断 / 编辑降级 | 编译失败或不完整结构 | 原始诊断、当前草稿 | 中文诊断、保留上一帧；补全待核查 | `compile-diagnostic`、Tinymist | app-surface:compile-notice / source-lens | README + TypeStory BSL + Tinymist Apache-2.0 | 待匹配（中文诊断已挂接） | 隐含标签补全未证实，不写成已实现 |
| `RA-021` | 可视化页边距 | 同上 README「Editing margins」 | 页面设置 | 选择页边距 | 边距值、当前源码 | `#set page(margin:)` 补丁与回显 | `setPageMargin`、源码反查 | main-ribbon:layout | README + TypeStory BSL | 已挂接（TS-005） | — |
| `RA-022` | 可视化页面布局 | 同上 README「page layout」 | 页面设置 | 选择纸张 / 方向 | 纸张值、当前源码 | `#set page(paper:)` 补丁与回显 | `setPageLayout` | main-ribbon:layout | README + TypeStory BSL | 已挂接（TS-005） | — |
| `RA-023` | 可视化文档标题 | 同上 README「document title」 | 页面设置 / 属性 | 编辑标题 | 标题文本 | `#set document(title:)` 补丁 | `setDocumentTitle` | main-ribbon:layout / backstage:info | README + TypeStory BSL | 已挂接（TS-005） | — |
| `RA-024` | Universe 包浏览与添加 | 同上 README | 包目录 / 网络数据 | 浏览并选择包 | 包名、版本、配置 | package preamble 候选补丁 | `PackagePrefixModal`、官方 Universe | main-ribbon:insert / package-tools | README + Tylina MIT | 待匹配（本地 catalog 已挂接） | 在线浏览 / 添加不属本轮网络扩张 |
| `RA-025` | 拼写检查 | 同上 README「Spellcheck」 | 校对诊断 | 文本变化 | 文档文本、字典 | 拼写建议状态 | 字典 / 外部库（未引入） | main-ribbon:review | README 来源登记；无新依赖 | 不采用（本轮） | §3 拼写与语法待用户拍板 |
| `RA-026` | 大纲浏览器 | 同上 README「Outline browser」 | 侧栏 / 导航 | 打开导航窗格 | 当前文档 symbols | 大纲树与定位状态 | `WorkspaceSidebarTools` | app-surface:ts-nav-pane | README + Tylina MIT | 已挂接（TS-011） | — |
| `RA-027` | 液态玻璃主题 | 同上 README「liquid glass」 | 外观皮肤 | 切换主题 | 外观偏好 | 另一套视觉 token | 两层 token、首帧解析层 | settings:appearance | README 视觉思路登记 | 不采用（本轮） | 现有三皮肤九组合冻结，不新增第四套组件 / 皮肤 |
| `RA-028` | Google Docs 式工具栏 | 同上 README | 工具栏范式 | 顶层工具操作 | 按钮与选区 | 工具栏 UI 状态 | 参考交互思路；TypeStory Ribbon | main-ribbon | README 视觉思路登记 | 不采用（本轮） | 图纸 B 已选 Word 交互范式，不保留第二套工具栏 |
| `RA-029` | localStorage 版本历史 | 同上 README「Version history」 | 历史面板 | 打开版本历史 | 文档快照与时间点 | 历史列表与恢复候选 | 底座 history、`.typk` 历史方案 | backstage:info:version-history | README + Tylina MIT | 待匹配（隔离 TS-022） | 单文件历史属 §3 待拍板，不新增第二文档模型 |
| `RA-030` | 单 HTML 离线 playground | 同上 README | 交付形态 | 打开独立 HTML | 内嵌源码与资源 | 浏览器离线编辑状态 | Web/WASM 构建 | web:playground | README 功能思路登记 | 不采用（本轮） | 本轮交付为 Windows Electron + `.typk`，不扩交付形态 |

### 2.2 Tylina v0.15.2 底座与已引入库可挂接原子

| 原子 ID | 名称 | 来源 | 类型 | 触发条件 | 输入（语法、选区） | 输出（新语法或 UI 状态） | 依赖 | 可挂接位置 | 许可与来源登记 | 状态 | 不采用原因 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `TY-001` | 统一取色控件 | `packages/editor/src/document/text-color-control.tsx:70` | 浮层 / 颜色 | 字色命令 | 六位 hex、选区 | 色板状态与 color 命令 | `TextColorControl` | main-ribbon:home / selection-toolbar | Tylina MIT | 已挂接（唯一取色原子） | — |
| `TY-002` | 取色色板与 RGB 输入 | `packages/editor/src/document/text-color-control.tsx:70` | 浮层字段 | 展开取色器 | 色板 / hex / RGB | 规范化 hex | TY-001 | editor:color-popover | Tylina MIT | 已挂接（TY-001 内） | — |
| `TY-003` | FontBook 资源查询 | `packages/editor/src/app/use-typestory-ribbon.ts:178` | 数据源 API | 启动 / 会话刷新 | `tinymist.getResources('/fonts')` | 原始 FontBook JSON | Tinymist session | editor:font-service | Tinymist Apache-2.0 | 已挂接（须改运行时刷新语义） | — |
| `TY-004` | 字体资源规范化 | `packages/editor/src/fonts/model.ts:21` | 纯函数数据源 | FontBook 返回 | 未知资源 JSON | 排序 FontFamily[] | TY-003 | editor:font-service | Tylina MIT | 已挂接 | — |
| `TY-005` | 字体浏览对话框 | `packages/editor/src/fonts/ui.tsx:26` | 对话框 | 打开字体工具 | session、工作区 | 字体浏览 / 选择状态 | TY-003 / TY-004 | editor:font-browser | Tylina MIT | 待匹配（非 Ribbon 等价 Combobox） | — |
| `TY-006` | 字体变体与字轴模型 | `packages/editor/src/fonts/model.ts:1` | 数据模型 | 字体族展开 | FontFamily / variants | 字重与字轴候选 | TY-004 | editor:font-service | Tylina MIT | 待匹配 | — |
| `TY-007` | 字体样张 | `packages/editor/src/fonts/sample.tsx:9` | 预览 | 字体工具预览 | family、workspace | 真实样张预览 | 真实编译与字体通路 | editor:font-browser | Tylina MIT | 待匹配 | — |
| `TY-008` | 表格编辑对话框 | `packages/editor/src/table-editor/ui.tsx:26` | 对话框 | 激活完整表格 | provider inspection、表格草稿 | 一次 canonical transaction | `useTableEditorController` | editor:table-modal | Tylina MIT | 已挂接（TS-004 入口） | — |
| `TY-009` | 表格网格 | `packages/editor/src/table-editor/spreadsheet-grid.tsx:49` | 网格 / 选区 | 单元格点击与拖拽 | 单元格位置、指针 / 键盘 | active cell 与矩形选区 | `TableEditorModel` | editor:table-grid | Tylina MIT | 已挂接（TY-008 内） | — |
| `TY-010` | 跨格选区 | `packages/editor/src/table-editor/model.ts:70` | 选区纯函数 | 拖过单元格 | anchor / focus | `TableCellRange` | TY-009 | editor:table-grid | Tylina MIT | 已挂接（TY-009 内） | — |
| `TY-011` | 行列增删 | `packages/editor/src/table-editor/model.ts:203,237,273,309` | 语法草稿变换 | 行列命令 | model、index | 新 TableEditorModel | TY-008 / TY-009 | editor:table-grid | Tylina MIT | 待匹配（底座能力可挂接） | — |
| `TY-012` | 合并与拆分 | `packages/editor/src/table-editor/model.ts:107,126,168` | 表格结构变换 | 合法矩形选区 | model、range | merged / split model | TY-010 | editor:table-grid | Tylina MIT | 待匹配（表格设计层待确认） | 表设计 / 表布局方案不擅自推进 |
| `TY-013` | 表格剪贴板 | `packages/editor/src/table-editor/model.ts:463,578`；`selection-clipboard.ts:9` | 剪贴板 / TSV | copy / cut / paste | 矩形选区、TSV | 表格草稿与系统表示 | TY-009 | editor:table-clipboard | Tylina MIT | 待匹配 | — |
| `TY-014` | 表格局部撤销栈 | `packages/editor/src/table-editor/history.ts:29,40` | 对话框内 history | 表格草稿编辑 | history action | 前一步 / 后一步草稿 | TY-008 | editor:table-history | Tylina MIT | 已挂接（对话框内） | — |
| `TY-015` | 插入菜单纯变换 | `packages/editor/src/editor/insert-menu.ts:17` | 语法变换纯函数 | 插入结构命令 | command、source、offsets | 单编辑 plan 与选区 | document intelligence | main-ribbon / quick-insert | Tylina MIT | 已挂接（多个 TS 原子） | — |
| `TY-016` | 快速插入面板 | `packages/editor/src/quick-insert/runtime.tsx:123`；`model.ts:164` | 浮层 / 搜索 | 快捷键或空段落 `+` | 查询、精确插入目标 | 过滤项与命令分派 | TY-015 / provider | editor:quick-insert | Tylina MIT | 待匹配（AI 项隔离） | — |
| `TY-017` | 剪贴板图片提取 | `packages/editor/src/images/clipboard.ts:10` | 剪贴板数据源 | paste 图片 | DataTransfer | ClipboardImage | 系统剪贴板 | document-surface | Tylina MIT | 待匹配（RA-011） | — |
| `TY-018` | 图片插入语法模型 | `packages/editor/src/images/model.ts:6` | 语法变换 | 图片插入 | 路径、尺寸、选区 | Typst 图片插入内容 | workspace resources | main-ribbon:insert | Tylina MIT | 已挂接（TS-004） | — |
| `TY-019` | 底座明暗主题 | `packages/editor/src/app/color-theme.ts:20` | 外观偏好 | 设置 / 系统变化 | light / dark / system 偏好 | resolved theme | editor settings | settings:appearance | Tylina MIT | 已挂接（TS-008 统一外观） | — |
| `TY-020` | 界面文字比例 | `packages/editor/src/app/typography.ts:69,82` | 设置 / 字阶 | 调整界面比例 | scale 偏好 | 外壳字阶，不改页面排版 | editor settings | settings:appearance | Tylina MIT | 待匹配 | — |
| `TY-021` | 侧栏工具容器 | `packages/editor/src/workspace/sidebar-tools.tsx:109` | 侧栏 / 面板 | 打开工具 | initialTool、工作区状态 | 工具视图状态 | workspace session | app-surface:ts-nav-pane | Tylina MIT | 已挂接（TS-011 / TS-012） | — |
| `TY-022` | 大纲数据与定位 | `packages/editor/src/workspace/sidebar-tools.tsx:109` | 大纲 / 导航 | 大纲工具激活 | document symbols | 大纲树与定位请求 | Tinymist document symbols | app-surface:ts-nav-pane | Tylina MIT / Tinymist Apache-2.0 | 已挂接（TS-011） | — |
| `TY-023` | 页面缩略图会话 | `packages/editor/src/workspace/outline-view-preference.ts:49`；底座 SlidesSidebar | 缩略图 / 页面导航 | 缩略图工具激活 | 当前成功 render session | 页面 PNG 与 active page | long-lived render session | app-surface:ts-nav-pane | Tylina MIT | 已挂接（TS-012） | — |
| `TY-024` | 大纲 / 缩略图偏好 | `packages/editor/src/workspace/outline-view-preference.ts:49` | 偏好数据源 | 切换导航视图 | outline / thumbnails | 持久化 view | TY-021 | workspace:outlineViewPreference | Tylina MIT | 已挂接（唯一视图偏好） | — |
| `TY-025` | 可用性与诊断通知 | `packages/editor/src/app/editor-availability-notices.tsx:6` | 诊断面板 | 编译 / 运行时错误 | 原始错误与状态 | 通知 UI 状态 | compiler diagnostics | app-surface:compile-notice | Tylina MIT | 已挂接（TS-014 中文化） | — |
| `TY-026` | 选区工具条 | `packages/editor/src/document/selection-toolbar.tsx:78` | 上下文工具条 | provider 确认选区 | source range、rendered boxes | 格式 / 结构动作状态 | document provider | selection-toolbar | Tylina MIT | 已挂接（取色 / 表格等） | — |
| `TY-027` | 剪贴板控制器 | `packages/editor/src/clipboard/controller.ts:77` | 控制器 | copy / cut / paste | surface、payload、mode | 系统剪贴板与精确编辑 | TY-028–030 | editor:system-clipboard | Tylina MIT | 已挂接（TS-015） | — |
| `TY-028` | Typst MIME 写入 | `packages/editor/src/clipboard/conversion.ts:10` | 剪贴板表示 | copy / cut | exact Typst source | 自有 MIME 与纯文本表示 | TY-027 | editor:system-clipboard | Tylina MIT | 已挂接（保格式） | — |
| `TY-029` | 粘贴内容解析 | `packages/editor/src/clipboard/conversion.ts:49` | 转换纯函数 | paste | typstSource / plainText | smart 粘贴内容 | TY-027 | editor:system-clipboard | Tylina MIT | 已挂接（外部文本转义） | — |
| `TY-030` | 剪贴板编辑面路由 | `packages/editor/src/clipboard/surface.ts:31,76,92` | 选区 / 命令路由 | 当前编辑面剪贴板事件 | active surface、selection | cut / paste 结果 | TY-027 | document/source/lens/preamble | Tylina MIT | 已挂接（底座） | — |
| `TY-031` | 编辑快捷键分类 | `packages/editor/src/document/keyboard-shortcuts.ts:50`；`use-standard-shortcuts.ts:1` | 快捷键 | 标准键盘事件 | key、modifiers、target | 编辑命令或不拦截 | Monaco / Ribbon commands | editor:window-keydown | Tylina MIT + TypeStory BSL | 已挂接（TS-013） | — |
| `TY-032` | 查找替换控制器与面板 | `packages/editor/src/document/find/use-document-find.ts:77`；`find/ui.tsx:11` | 查找面板 / 命令 | Ctrl+F / Ctrl+H | 查询、替换文本、选区 | 匹配高亮与替换 plan | source mapping、唯一补丁通路 | document-pane:find-panel | Tylina MIT + TypeStory BSL | 已挂接（TS-016） | — |
| `TY-033` | 导出格式目录 | `packages/editor/src/export/model.ts:49,91` | 数据源 / 参数模型 | 打开导出 | format id、设置 | 默认导出设置与格式列表 | Tinymist export | editor:export-modal | Tylina MIT | 已挂接（底座） | — |
| `TY-034` | Tinymist 导出命令 | `packages/editor/src/export/model.ts:120` | 命令构造 | 执行导出 | format、页范围、参数 | typed export command | canonical workspace | main:export-service | Tinymist Apache-2.0 | 已挂接（PDF/PNG/SVG） | — |
| `TY-035` | 导出控制器 | `packages/editor/src/export/use-export-controller.ts:30,198` | 控制器 / 状态 | 快速导出或确认导出 | canonical snapshot、destination | progress、结果与通知 | TY-034 | backstage:export / editor:export-modal | Tylina MIT | 已挂接（TS-017） | — |
| `TY-036` | 导出对话框与通知 | `packages/editor/src/export/tool-ui.tsx:54`；`quick-notice.tsx:8` | 对话框 / 通知 | 打开导出工具 | formats、settings、preview | 预览与导出状态 | TY-033–035 | editor:export-tool-modal | Tylina MIT | 已挂接（TS-017） | — |
| `TY-037` | 源码命令执行 | `packages/editor/src/editor/source-command.ts:1`；`use-typestory-ribbon.ts:390` | AST 命令通路 | Ribbon AST 命令 | command、state、repository | SourceCommandPlan 应用结果 | document intelligence | ribbon:commands | Tylina MIT | 已挂接（唯一通路） | — |
| `TY-038` | 候选工作区校验 | `packages/editor/src/editor/source-repository/document-source-candidate.ts:1`；`editor-state-projection.ts:29` | 校验边界 | 应用 plan 前 | expectedSource、plan、workspace | validated candidate 或拒绝 | Tinymist validation | ribbon:commands | Tylina MIT | 已挂接（validate） | — |
| `TY-039` | 保留选区应用计划 | `packages/editor/src/editor/source-repository/document-source-commands.ts:1`；`use-typestory-ribbon.ts:321` | 事务 / history | 校验通过 | expectedSource、plan、historyGroup | canonical source、选区与 undo 步 | Monaco repository | ribbon:commands | Tylina MIT | 已挂接（apply） | — |
| `TY-040` | 撤销可用性反查 | `packages/editor/src/editor/source-repository/monaco-workspace-source-repository.ts:607,611` | 状态读回 | publishState | filePath | canUndo / canRedo | Monaco undo-redo service | main-ribbon:clipboard | Tylina MIT + TypeStory BSL | 已挂接（TS-015 相关状态） | — |
| `TY-041` | Source Lens / 前导源码区 | `packages/editor/src/source-lens/app-bridge.ts:24`；`document/preamble-area/ui.tsx:50` | 高级编辑面 | 结构激活或显式高级入口 | exact source range、draft | 局部 draft 与一次 canonical edit | Tinymist / Monaco | source-lens / preamble | Tylina MIT | 已挂接（普通默认路径不暴露） | — |
| `TY-042` | 包前置配置 | `packages/editor/src/package-tools/ui.tsx:52`；`use-package-prefix-controller.ts:14` | 对话框 / 包配置 | 选择维护包与配置 | package id、选项、target | import / setup plan 与预览 | Typst 编译、固定 catalog | main-ribbon:insert / package-tools | Tylina MIT | 待匹配（RA-024 本地子集） | — |
| `TY-043` | 模板库 | `packages/editor/src/templates/gallery/ui.tsx:36` | 对话框 / 数据源 | 新建或插入模板 | catalog、过滤、目标 | 模板预览与物化计划 | 内置 / Universe catalog | getting-started / template-gallery | Tylina MIT | 待匹配（TS-027 隔离首启入口） | — |
| `TY-044` | 全局设置 | `packages/editor/src/settings/ui.tsx:91`；`settings/surface.tsx:37` | 设置对话框 | 文件 → 选项 / Ctrl+, | 偏好与分类搜索 | 即时偏好状态，不重建文档 | typed settings store | backstage:options / settings | Tylina MIT | 待匹配（P0-2B 挂接） | — |
| `TY-045` | 中文界面偏好 | `packages/editor/src/app/locale.tsx:30`；`packages/editor-host/src/locale-zh.ts:1` | 语言数据源 | 中文 UI | locale 偏好 | 中文菜单 / 对话框文案 | settings / locale catalog | settings / all UI | Tylina MIT + TypeStory BSL | 已挂接（中文术语口径） | — |
| `TY-046` | 内容导入与系统剪贴板读取 | `packages/editor/src/content-import/source-model.ts:1`；`use-typestory-ribbon.ts:345` | 导入 / IPC | 粘贴按钮或导入内容 | MIME payload | 统一 ContentImport payload | 主进程剪贴板读取 | ipc:content-import-read-clipboard | Tylina MIT | 已挂接（TS-015） | — |
| `TY-047` | 版本历史底座 | `docs/feature-atoms.md:34`；Tylina history 模块登记 | 历史面板 / sidecar | 打开历史 | workspace snapshots | 历史列表与恢复候选 | 独立 history store | backstage:info:version-history | Tylina MIT | 待匹配（TS-022 隔离） | `.typk` 历史方案待拍板 |
| `TY-048` | 表格 inspection 入口 | `packages/editor/src/table-editor/use-selected-table-inspection.ts:1`；`use-table-editor-controller.ts:64` | 上下文出现条件 | 选区位于可编辑表格 | exact source revision / selection | 完整表格 range 与可编辑状态 | Typst AST / compiled inspection | selection-toolbar:table / contextual-tabs | Tylina MIT | 待匹配（上下文选项卡） | 表设计 / 表布局方案待确认，不常驻 |
| `TY-049` | 界面排版与字阶 | `packages/editor/src/app/typography.ts:69` | 外观 / 字阶 | 外壳渲染 | UI scale、语义 token | 外壳字阶与密度 | two-level tokens | settings / all chrome | Tylina MIT | 已挂接（九组合 token） | — |
| `TY-050` | Lens 尺寸与拖拽 | `packages/editor/src/source-lens/layout.ts:76,143,176,216` | 拖拽 / 浮层布局 | Lens 打开与 resize | viewport、selection boxes、pointer | Lens 几何状态 | Source Lens session | source-lens | Tylina MIT | 已挂接（高级编辑面） | — |

### 2.3 `.typk`、Tinymist 与 fflate 积木

| 原子 ID | 名称 | 来源 | 类型 | 触发条件 | 输入（语法、选区） | 输出（新语法或 UI 状态） | 依赖 | 可挂接位置 | 许可与来源登记 | 状态 | 不采用原因 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `PK-001` | typst-pack v2 清单 | `packages/editor-host/src/typestory-package.ts:4,160,218`；`docs/reports/base-assessment.md:56-75` | 容器解析 / 校验 | 打开 `.typk` | ZIP entries、manifest | entrypoint、声明文件与拒绝诊断 | strict TOML subset | main:typestory-package | typst-pack MIT/Apache-2.0 + TypeStory BSL | 已挂接（TS-006） | — |
| `PK-002` | 私有 sidecar 标准项目文件 | `packages/editor-host/src/typestory-package.ts:12,16`；`docs/reports/base-assessment.md:75-88` | sidecar / 偏好 | 读写审阅 / 偏好 | `project/.typestory/state.json` | 声明的 state 文件与 SHA-256 | PK-001 | `.typk` 内部 project | typst-pack MIT/Apache-2.0 | 已挂接（不存模型快照） | — |
| `PK-003` | fflate ZIP 读写 | `apps/desktop/package.json:80`；`apps/desktop/src/main/typestory-package/service.ts:12` | ZIP 库 API | 打开 / 原子保存 | ZIP bytes / entries | 解压与重打包 bytes | fflate 0.8.3 | main:typestory-package | fflate MIT | 已挂接（TS-006） | — |
| `PK-004` | Tinymist 字体与语言资源 | `docs/agents/reference-projects.md:7-48`；`use-typestory-ribbon.ts:178` | LSP / 资源 API | session 启动与文档同步 | workspace、资源请求 | FontBook、诊断、语义与编译结果 | Tinymist sidecar | main / editor:font-service / source-lens | Tinymist Apache-2.0 | 已挂接（底座） | — |

### 2.4 既有 28 枚功能原子复核（不重复创建）

| 原子 ID | 名称 | 来源 | 类型 | 触发条件 | 输入（语法、选区） | 输出（新语法或 UI 状态） | 依赖 | 可挂接位置 | 许可与来源登记 | 状态 | 不采用原因 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `TS-001` | 文档编辑核心 | `docs/feature-atoms.md:13`；`app-surface.tsx:95` | 编辑面 | 点选 / 输入 | 源码、精确选区 | 语法补丁与编辑反馈 | TY-037–039 | document-input-bridge | TypeStory BSL + Tylina MIT | 已挂接（白名单） | — |
| `TS-002` | 真实编译预览 | `docs/feature-atoms.md:14`；`apps/desktop/src/main/index.ts:461` | 编译 / 渲染 | 源码 revision 变化 | workspace 快照 | 最近成功帧与诊断 | Tinymist | document-surface | Tylina MIT / Tinymist Apache-2.0 | 已挂接（白名单） | — |
| `TS-003` | 开始选项卡控件 | `docs/feature-atoms.md:15`；`RibbonHomeControls.tsx:51-323` | Ribbon 控件组 | 开始选项卡 | 命令、字体 / 段落状态 | 语法命令与按钮态 | TS-001 / TS-013–016 | main-ribbon:home | TypeStory BSL | 已挂接（呈现层待重建） | — |
| `TS-004` | 结构化元素控件 | `docs/feature-atoms.md:16`；`RibbonStructuredControls.tsx:100` | Ribbon / 对话框入口 | 插入 / 引用命令 | 表格、图片、链接、公式等 | 结构化语法补丁 | TY-008–018 | main-ribbon:insert/references | TypeStory BSL + Tylina MIT | 已挂接（白名单） | — |
| `TS-005` | 页面级控件 | `docs/feature-atoms.md:17`；`RibbonPageControls.tsx:22` | 页面设置 / 文件切换 | 布局命令 | 页边距、纸张、标题、include | 页面语法补丁与回显 | 唯一补丁通路、`.typk` 清单 | main-ribbon:layout | TypeStory BSL | 已挂接（白名单） | — |
| `TS-006` | `.typk` 单文件生命周期 | `docs/feature-atoms.md:18`；`typestory-package/service.ts:1` | 文件生命周期 | 双击 / 打开 / 保存 | `.typk` bytes、目标路径 | 临时工作区与原子写回 | PK-001–003 | main / backstage / file-association | TypeStory BSL + fflate MIT | 已挂接（白名单） | — |
| `TS-007` | Backstage 位置骨架 | `docs/feature-atoms.md:19`；`BackstageControls.tsx:1` | 页面骨架 / 槽位 | 文件选项卡 | 槽位 id、归属、active package | 四页与已点亮状态 | TS-006 / TS-017 | backstage:info/save-as/export/change-type | TypeStory BSL | 已挂接（待像素重建） | — |
| `TS-008` | 三皮肤三模式 | `docs/feature-atoms.md:20`；`theme/appearance.ts:30` | 外观偏好 | 设置变化 / 系统变化 | skin、mode | 九组合与首帧状态 | two-level tokens、first-frame | settings:appearance / first-frame | TypeStory BSL | 已挂接（顶栏入口待移除） | — |
| `TS-009` | 单实例与文件转发 | `docs/feature-atoms.md:21`；`window-lifecycle.ts:13` | 进程 / 文件关联 | 二次启动 / 双击文件 | argv、文件路径 | 单窗口与打开请求 | TS-006 | main / second-instance | Tylina MIT + TypeStory BSL | 已挂接（白名单） | — |
| `TS-010` | 呈现层精修 | `docs/feature-atoms.md:22`；`shell.css:1` | 视觉呈现 | 外壳渲染 | semantic tokens | 四态与九组合样式 | TS-008 | main-ribbon / backstage | TypeStory BSL | 已挂接（本轮重建对象） | — |
| `TS-011` | 导航窗格大纲 | `docs/feature-atoms.md:23`；`RibbonViewControls.tsx:1` | 视图开关 / 大纲 | 视图 → 显示 | navigation state、symbols | 大纲与定位状态 | TY-021 / TY-022 | main-ribbon:view / ts-nav-pane | TypeStory BSL + Tylina MIT | 已挂接（白名单） | — |
| `TS-012` | 页面缩略图 | `docs/feature-atoms.md:24`；`outline-view-preference.ts:49` | 视图切换 / 缩略图 | 导航窗格切到缩略图 | render session、页面 | 页面 PNG 与活动页 | TY-023 / TY-024 | app-surface:ts-nav-pane | Tylina MIT | 已挂接（白名单） | — |
| `TS-013` | 标准快捷键 | `docs/feature-atoms.md:25`；`use-standard-shortcuts.ts:1` | 快捷键 | 保存 / 查找 / 格式 / 撤销 | 键盘事件、当前编辑面 | 保存、面板或格式命令 | TS-006 / TS-016 / TY-031 | editor:window-keydown | TypeStory BSL + Tylina MIT | 已挂接（白名单） | — |
| `TS-014` | 富错误诊断 | `docs/feature-atoms.md:26`；`compile-diagnostic.ts:1` | 中文诊断 | 编译失败 | 原始 Typst 错误 | 中文类别 / 摘要 / 建议、原始诊断折叠 | TY-025 | app-surface:compile-notice | TypeStory BSL + Tylina MIT | 已挂接（白名单） | — |
| `TS-015` | 剪贴板动作 | `docs/feature-atoms.md:27`；`RibbonHomeControls.tsx:51` | 按钮 / 剪贴板 | 粘贴 / 剪切 / 复制 | payload、当前选区 | 自有 MIME 与精确语法补丁 | TY-027–030 / TY-046 | main-ribbon:clipboard | TypeStory BSL + Tylina MIT | 已挂接（白名单） | — |
| `TS-016` | 查找替换 | `docs/feature-atoms.md:28`；`document/find/*` | 查找面板 / 命令 | Ctrl+F / Ctrl+H | 查询、替换文本、选区 | 高亮与替换 plan | TY-032 / TY-038–039 | document-pane:find-panel | TypeStory BSL + Tylina MIT | 已挂接（白名单） | 正则 / 全字匹配按判据④不采用 |
| `TS-017` | 导出对话框槽位 | `docs/feature-atoms.md:29`；`export/use-export-controller.ts:30` | Backstage / 导出 | 创建 PDF/XPS（PDF） | 当前 workspace、目标 | 导出对话框、进度与结果 | TY-033–036 | backstage:export:create-pdf-xps | TypeStory BSL + Tylina MIT | 已挂接（白名单） | XPS 不采用，Typst 无此目标 |
| `TS-018` | AI 助手 | `docs/feature-atoms.md:30`；`workspace-agent/runtime.tsx:1` | 侧栏 / 外部服务 | 未批准 | 无 | 隔离，无运行时入口 | 外部 Agent / 密钥边界 | 12 挂载点注册点为 0 | Tylina MIT；登记来源 | 待匹配（隔离） | 本轮不接密钥 / 网络 / SDK，归 v0.2.0 特色线 |
| `TS-019` | 双栏源码面 | `docs/feature-atoms.md:31`；`App.tsx:591` | 高级源码入口 | 显式高级入口 | source draft | Monaco 源码编辑状态 | TY-041 | source-lens / source（高级） | Tylina MIT | 已挂接（高级入口；默认入口隔离） | 普通用户默认路径不接触源码 |
| `TS-020` | 工作区目录侧栏 | `docs/feature-atoms.md:32`；`chrome.tsx:274` | 目录侧栏 | 不触发 | 无 | 隔离，无入口 | 目录 workspace | 全部挂载点为 0 | Tylina MIT | 不采用（用户可见层） | 与 `.typk` 单文件红线冲突，永久排除 |
| `TS-021` | 演示模式 | `docs/feature-atoms.md:33`；`chrome.tsx:241` | 演示视图 | 未批准 | 当前页面 | 隔离，无入口 | slidesWorkspace | 全部挂载点为 0 | Tylina MIT | 待匹配（隔离） | §3 待拍板，归 v0.2.0 特色线 |
| `TS-022` | 版本历史 | `docs/feature-atoms.md:34`；TY-047 | 历史面板 | 未批准 | 文档快照 | 隔离，无入口 | `.typk` 历史方案 | backstage:info:version-history（骨架） | Tylina MIT | 待匹配（隔离） | §3 待拍板，不新增第二文档模型 |
| `TS-023` | 审阅批注与修订 | `docs/feature-atoms.md:35`；`selection-toolbar.tsx:186` | 审阅 / sidecar | 未批准 | 锚点、补丁提案 | 隔离，无入口 | `.typestory/state.json` | main-ribbon:review（骨架） | Tylina MIT + TypeStory BSL | 待匹配（隔离） | §3 待拍板，归 v0.1.9，不擅自实现 |
| `TS-024` | 选区 AI 菜单 | `docs/feature-atoms.md:36`；`selection-agent-menu.tsx:39` | 上下文 AI | 不触发 | 无 | 隔离，无入口 | TS-018 | selection-toolbar 注册点为 0 | Tylina MIT | 不采用（本轮） | 同 AI 隔离，不接外部服务 |
| `TS-025` | 快速插入 AI | `docs/feature-atoms.md:37`；`quick-insert/runtime.tsx:123` | 快速插入 AI 项 | 不触发 | 无 | 隔离，无入口 | TS-018 / TY-016 | quick-insert:ai 注册点为 0 | Tylina MIT | 不采用（本轮） | 非 AI 插入由既有 Ribbon / Quick Insert 承担 |
| `TS-026` | 外部 Agent 设置 | `docs/feature-atoms.md:38`；`settings/agent-settings.tsx:30` | 外部服务设置 | 不触发 | 无 | 隔离，无入口 | 外部 Agent / 权限模型 | settings:agent 注册点为 0 | Tylina MIT | 不采用（本轮） | 不接密钥 / 网络 / SDK |
| `TS-027` | 模板库首启入口 | `docs/feature-atoms.md:39`；TY-043 | 首启 / 模板库 | 未批准 | 模板 catalog | 隔离首启按钮；底座库保留 | TY-043 | getting-started:templates（隔离） | Tylina MIT | 待匹配（底座可挂接） | 首启纯诊断态；模板产品入口后续确认 |
| `TS-028` | 顶栏搜索与自动保存指示 | `docs/feature-atoms.md:40`；`chrome.tsx:165` | 顶栏 / 指示 | 不触发 | 无 | 隔离，无入口 | `.typk` 原子保存 | topbar:search 注册点为 0 | Tylina MIT | 不采用（本轮） | 顶栏仅保留 Word 范式元素，归 v0.1.10 复核 |

## 3. 全量复核结论

- 原子总数：112（README 30 + 底座 50 + 单文件 / 语言资源积木 4 + 既有 TypeStory 28）。
- 字段：每行 12 个必填字段；来源必须为 URL 或文件 + 行号；状态只取「待匹配 / 已挂接 / 不采用」并附必要限定。
- 无两套等价原子：README 项是能力参考，TY/PK 是实现积木，TS 是既有白名单复核；三者通过显式 ID 引用连接，不复制第二份实现。
- 与既有台账关系：`feature-atoms.md` 继续决定启不启用；本文件不越过白名单批准流程。`ui-atoms.md` 继续登记呈现零件，`capability-map.md` 继续维护能力面，`backstage-slots.md` 继续维护位置骨架。
- 待拍板与排除：§3 待拍板项保持「待用户拍板」；表设计 / 表布局只在真实表格上下文出现，方案待确认；正则 / 全字匹配、XPS 与其他不能实现格式保持原结论；TS-D21、稳定版「检查更新」与 O1–O14 状态不变。
- 下一步：步骤 2 只能依据这些原子与 Word 官方手册规格搭建空架子；本文件的「已挂接」表示已有实现证据，不等于新外壳已经点亮，也不计入步骤 3 点亮率。

