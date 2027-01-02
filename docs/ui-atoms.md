# UI Atoms & Legacy Audit (v0.1.2 P0-4 / P0-4B)

This file is the single registry for reusable UI/command atoms and for the
"forward audit" of every button shipped so far. Two rules govern it:

1. **Atom-first**: any new button / dropdown / popover / panel must first look up
   this registry (all legally introduced base + reference sources) and attach to
   an existing atom or API. Writing a second equivalent UI is forbidden.
2. **Forward audit**: every round re-audits already-shipped controls, not only
   the new ones.

License layers (route consensus #5):

| Layer | Source | What may be used |
|---|---|---|
| Base (MIT, vendored) | Tylina v0.15.2 (`@tylina/editor`, `@tylina/editor-host`) | UI atoms + pure syntax transforms may be extracted / reused directly |
| Base runtime (Apache-2.0) | Tinymist (`tinymist.getResources`) | command / resource APIs |
| Read-only references | `Explosion-Scratch/typst-wysiwyg` (no LICENSE), `flatflax` (GPL-3.0), `Texpile` / `PPTist` (AGPL-3.0), Typewave (commercial), Word help/screenshots | ideas, capability lists and layout paradigms only — **no code, no assets** |

## 1. Registered atoms

| Atom | Source / license | Location | Input | Output | Attached at | Status |
|---|---|---|---|---|---|---|
| `TextColorControl` (`documentTextColorPopover`) | Tylina (MIT), extracted from `selection-toolbar.tsx` in v0.1.2 | `packages/editor/src/document/text-color-control.tsx` | `contextKey`, `labels`, `onColor` | hex color string | Selection toolbar + Ribbon 字体颜色 button (`ts-cmd-text-color`) | **Reused** (single picker implementation) |
| `TEXT_COLOR_SWATCHES` palette | Tylina (MIT) | same file | — | swatch list | inside `TextColorControl` | Reused |
| `normalizeFontResource` / `FontFamily` | Tylina (MIT) | `packages/editor/src/fonts/model.ts` | `tinymist.getResources('/fonts')` payload | sorted `FontFamily[]` | Font browser modal + Ribbon 字体 dropdown data source | **Reused** (single normalizer) |
| `tinymist.getResources('/fonts')` | Tinymist (Apache-2.0) | `source-editor/language-service/session.ts` → `FontBrowserModal`, `use-typestory-ribbon.ts` | `['/fonts']` | font resource JSON | Ribbon font dropdown EnumSource | **Reused** |
| `executeSyncedCommand` | Tylina (MIT) | `source-editor/language-service/session.ts` | workspace, document, command | response | same | Reused |
| `editorCommands.dispatchUndo/Redo/SelectAll` | Tylina (MIT) | preload bridge | — | command dispatch | Ribbon 剪贴板 group | Reused |
| `unified source command plan` (`preparePureSyntaxCommand` → `validateDocumentSourceCommandCandidate` → `applySourceCommandPlanPreservingSelection`) | TypeStory own (BSL 1.1) | `packages/editor-host/src/typestory-ribbon-syntax.ts`, `use-typestory-ribbon.ts` | Typst source + offsets + command | `SourceCommandPlan` | all Ribbon text/paragraph buttons **+ v0.1.2 阶段二全部结构化按钮** | Reused |
| `inspectTypstTextContext` | TypeStory own (BSL 1.1) | `typestory-ribbon-syntax.ts` | source + offsets + revision | `TypeStoryRibbonState` (button states read back from source; v0.1.2 阶段二新增 `imageWidth` / `tableColumns` / `figureCaption` 反查) | every button state | Reused |
| `createInsertMenuEdit`（插入菜单纯变换） | Tylina (MIT) | `packages/editor/src/editor/insert-menu.ts` | command (`link` / `footnote` / `reference` / `label` / `outline` / `inline-math` / `block-math` …) + source + offsets | 单编辑 `SourceCommandPlan`（edits + 选区） | v0.1.2 阶段二 `insertLink` / `insertFootnote` / `insertReference` / `insertLabel` / `insertToc` / `insertMath:inline|block` 七个按钮 | **Reused**（直接复用底座插入菜单变换，未另写第二份实现） |
| 底座表格编辑器（`TableSpreadsheetGrid` + `TableEditorModel`） | Tylina (MIT) | `packages/editor/src/editor/table-editor*.tsx` | 表格源码 AST | 单元格原地编辑、跨格选区（`createTableCellRange` / `dragSelection`） | v0.1.2 阶段二 `ts-cmd-edit-table`（经 `typestory:open-table-editor` 事件桥接 `tableEditorController.openSelectedTable()`） | **Reused**（TypeStory 只做入口桥接，不重写表格 UI） |
| Lucide icon set (ISC, 41 icons) | Lucide v1.98.0 | `apps/desktop/src/renderer/src/assets/icons/lucide/` | icon name | SVG | Ribbon / appearance / 结构化按钮图标（阶段二新增 table / image / link / sigma / list-tree / book-text / quote 7 枚） | Reused |
| `fflate` ZIP read/write (MIT, existing desktop dependency) | fflate 0.8.3 | `apps/desktop/src/main/typestory-package/service.ts` | ZIP bytes / entries | validated files | `.typk` open / atomic save / write-read digest verification | **Reused** (no new dependency) |
| typst-pack v2 layout + `[[files]]` SHA-256 sidecar | typst-pack / typkit format spec (MIT/Apache-2.0); A0 `docs/reports/base-assessment.md` §2.1–2.2 | `packages/editor-host/src/typestory-package.ts`, `apps/desktop/src/main/typestory-package/ipc.ts` | manifest + declared files | `TypkOpenResult` / `TypkSaveResult` | Backstage v0.1.3 properties / open / save / save-as actions | **Reused** (standard container, no second document model) |
| `TypeStoryRibbonState` page-level source readback | TypeStory own (BSL 1.1) | `packages/editor-host/src/typestory-ribbon-syntax.ts` | source + offsets | `pageMargin` / `pageLayout` / `documentTitle` / `activeCommands` | v0.1.3 `RibbonPageControls` 5 controls | **Reused** (same readback atom) |
| `typestory-select` / `typestory-combobox-filter` (v0.1.4 呈现精修) | Fluent 2 Dropdown (MIT) + shadcn/ui Select/Combobox (MIT) + Radix UI Listbox (MIT) 规范思路；`@tabler/icons-react` 图标体系不变 | `apps/desktop/src/renderer/src/shell/RibbonHomeControls.tsx:134`, `RibbonPageControls.tsx`, `shell.css` | 选项集 + 过滤词 + 语义 token | 选中态回显、键盘导航、四类交互态 | 字体/字号/字重/行距/段距/样式/页面级/结构化下拉与 351 字体搜索 | **Reused** (规范挂接，零代码复制，原生 `<select>` 保留无障碍与键盘导航) |
| `FontBrowserModal` | Tylina (MIT) | `packages/editor/src/fonts/ui.tsx` | session | — | existing tool modal (not Ribbon) | Kept as-is; Ribbon does not re-implement it |
| Styling / typography / undo helpers | Tylina | `packages/editor/src/**` | — | — | — | Pending reuse (not attached this round) |

### Not adopted (registry only)

| Candidate | Reason |
|---|---|
| `typst-wysiwyg` `font_collection.go` / `fonts.go` | No LICENSE: idea only — "font collection organised as one normalizer"; not copied. Tylina's `normalizeFontResource` already fulfils this role. |
| `flatflax`, `Texpile`, `PPTist` | GPL-3.0 / AGPL-3.0 — excluded, no code or assets. |
| Typewave | Commercial — excluded. |
| Word / Fluent icon assets | Microsoft trademarks — never used; classic skin uses original tokens only. |

## 2. Legacy Audit (forward audit, P0-4B)

Scope: all controls that are visible and already shipped — the 29 controls of the
v0.1.1 Home tab (clipboard 3, font 3 selects + 8 toggles + color 1, paragraph 4 align + 4 list + 2 spacing selects, style 1 select + 3 heading buttons).
v0.1.0 shell had no visible controls (0 functional buttons).

Verdict key: **A** = attach to existing atom; **B** = fix data source; **C** = self-built required, documented here (no base equivalent); **D** = bug / degraded visual.

| # | Control ID | Original source | Base / reference counterpart | Verdict | Correction | Status |
|---|---|---|---|---|---|---|
| 1 | `ts-cmd-undo` | self-built ribbon button | base `editorCommands.dispatchUndo` (command reused); no base Ribbon button atom | C | Command already reused; presentation kept (base has no Ribbon atom) | Accepted exception |
| 2 | `ts-cmd-redo` | self-built | `dispatchRedo` | C | same | Accepted exception |
| 3 | `ts-cmd-select-all` | self-built | `dispatchSelectAll` | C | same | Accepted exception |
| 4 | `ts-cmd-font-family` | self-built `<select>` + hardcoded 5-font list | `normalizeFontResource` + `tinymist.getResources('/fonts')` | **B (data incomplete)** | Dropdown now fed by FontBook via `TypeStoryRibbonState.fontFamilies`; validation accepts any plausible family name | **Fixed** |
| 5 | `ts-cmd-font-size` | self-built `<select>` | none (base has no ribbon size dropdown) | C | Presentation kept; values are pure `#text(size:)` syntax | Accepted exception |
| 6 | `ts-cmd-font-weight` | self-built `<select>` | none | C | same | Accepted exception |
| 7 | `ts-cmd-bold` | self-built button | base AST command `toggleStrong` + readback | C | Command reused from base | Accepted exception |
| 8 | `ts-cmd-italic` | self-built button | `toggleEmphasis` | C | same | Accepted exception |
| 9 | `ts-cmd-underline` | self-built button | `toggleUnderline` | C | same | Accepted exception |
| 10 | `ts-cmd-strike` | self-built button | `toggleStrikethrough` | C | same | Accepted exception |
| 11 | `ts-cmd-highlight` | self-built button | `toggleHighlight` | C | same | Accepted exception |
| 12 | `ts-cmd-raw` | self-built button | `toggleRaw` | C | same | Accepted exception |
| 13 | `ts-cmd-superscript` | self-built button | `toggleSuperscript` | C | same | Accepted exception |
| 14 | `ts-cmd-subscript` | self-built button | `toggleSubscript` | C | same | Accepted exception |
| 15 | `ts-cmd-text-color` | self-built 6-value `<select>` | base `DocumentTextColorControl` (swatches / palette / hex / RGB / ✓) | **A + D (two pickers)** | Replaced select with the shared `TextColorControl` atom | **Fixed** |
| 16 | `ts-cmd-align-left` | self-built button | `setTextAlign:left` pure syntax | C | no base ribbon atom | Accepted exception |
| 17 | `ts-cmd-align-center` | self-built button | `setTextAlign:center` | C | same | Accepted exception |
| 18 | `ts-cmd-align-right` | self-built button | `setTextAlign:right` | C | same | Accepted exception |
| 19 | `ts-cmd-align-justify` | self-built button | `setTextAlign:justify` | C | same | Accepted exception |
| 20 | `ts-cmd-bullet-list` | self-built button | `setBulletList` | C | same | Accepted exception |
| 21 | `ts-cmd-numbered-list` | self-built button | `setNumberedList` | C | same | Accepted exception |
| 22 | `ts-cmd-indent-increase` | self-built button | dispatch: `indentList` / `indentLines` | C | same | Accepted exception |
| 23 | `ts-cmd-indent-decrease` | self-built button | dispatch: `outdentList` / `outdentLines` | C | same | Accepted exception |
| 24 | `ts-cmd-line-spacing` | self-built `<select>` | `#set par(leading:)` pure syntax | C | same | Accepted exception |
| 25 | `ts-cmd-paragraph-spacing` | self-built `<select>` | `#set par(spacing:)` pure syntax | C | same | Accepted exception |
| 26 | `ts-cmd-style` | self-built `<select>` | AST `setParagraph` / `setHeading1-6` / list commands | C | same | Accepted exception |
| 27 | `ts-cmd-heading-1` | self-built button | `setHeading1` | C | same | Accepted exception |
| 28 | `ts-cmd-heading-2` | self-built button | `setHeading2` | C | same | Accepted exception |
| 29 | `ts-cmd-heading-3` | self-built button | `setHeading3` | C | same | Accepted exception |

### Audit summary

- Controls audited: **29** (+0 from v0.1.0 — skeleton had no visible controls).
- "No reference, generated from scratch, and a base-equivalent atom existed": **1** (`ts-cmd-text-color`) → corrected by attaching `TextColorControl`.
- Data incomplete: **1** (`ts-cmd-font-family` hard-coded 5 families) → corrected by FontBook enumeration via `normalizeFontResource`.
- Remaining self-built controls: **27** — all are Ribbon-strip controls for which Tylina v0.15.2 has no equivalent atom. They are accepted as documented exceptions; per-category evidence below.
- Gate: `verify-contracts` asserts the audit table has 29 rows, the color atom is shared, and the font list comes from FontBook.

### 27 个自建例外「现有零件为何不适用」证据（v0.1.2 P0-4B 补齐）

27 个例外按「证据类别」分组，逐类给出底座零件核查结论（核查于 Tylina v0.15.2 源码，命令级零件均已复用，例外只存在于**展示层**）：

1. **命令通道自建（#1–#3 undo/redo/select-all）**：底座存在 `editorCommands.dispatchUndo/Redo/SelectAll`（已复用），但底座把这三个动作放在原生菜单与快捷键里，**没有 Ribbon 按钮原子**；Ribbon 按钮本身必须自建，命令层无重复实现。
2. **字体组下拉（#4–#6）**：底座字体 UI 是 `FontBrowserModal`（模态浏览器，非 Ribbon `<select>`）；#4 已改为 FontBook 数据源（判定 B 已修复），#5/#6 的字号/字重是 Typst `#text(size:/weight:)` 纯语法，底座无对应下拉原子。
3. **行内样式切换按钮（#7–#14）**：底座存在 AST 命令 `toggleStrong/Emphasis/Underline/Strikethrough/Highlight/Raw/Superscript/Subscript`（**全部已复用**），但底座的触发面是选区工具条（`selection-toolbar`）而非 Ribbon 条；Ribbon 按钮壳自建，无第二套切换逻辑。
4. **字色（#15）**：底座有完整 `TextColorControl` 原子，判定 A 已修复并共享；此行不再属于例外统计口径中的"自建"（保留在表中为历史轨迹）。
5. **段落对齐/列表/缩进按钮（#16–#23）**：底座无 Ribbon 段落组；`setTextAlign:*` 为纯函数语法变换（TypeStory 自有，BSL 1.1），`indentList/outdentList/indentLines/outdentLines` 为底座 AST 命令（已复用）。
6. **行距/段距/样式下拉（#24–#26）**：`#set par(leading:/spacing:)` 与 `setParagraph/setHeading1-6` 均为语法/AST 层复用；底座没有这些下拉的 Ribbon 展示原子。
7. **标题按钮（#27–#29）**：同上，`setHeading1-3` AST 命令已复用，按钮壳自建。

结论：**27 个例外无一存在"底座已有等价零件却不复用"的情况**——所有可复用的命令/变换/数据源原子均已复用（见第 1 节登记表），例外只发生在 Tylina 不具备 Ribbon 展示层这一事实上。v0.1.2 阶段二新增的结构化按钮同样遵循该结论：`createInsertMenuEdit`、底座表格编辑器、`TextColorControl`、FontBook、Lucide 图标全部复用，仅 Ribbon 按钮壳与 `RibbonStructuredControls` 展示层自建（已登记于第 1 节）。

## 成熟项目规范 → 本项目落点对照表（v0.1.4 P0-2）

| 成熟项目规范（仅借思路与规范，不复制代码/资产） | 本项目落点（文件与实测） |
|---|---|
| Fluent 2 Dropdown / Combobox（MIT）：列表密度、选中态、hover/pressed/selected/disabled 四态 | `shell.css` `.tsRibbonSelect` 四类交互态 + `RibbonHomeControls.tsx:134` `ToolSelect` 选中态回显；`classic` 硬边不退化 |
| shadcn/ui Select / Combobox（MIT）：语义 token、过滤输入与无障碍标签 | `RibbonHomeControls.tsx` `ts-cmd-font-family-search`（`aria-label="搜索本机已安装字体"`，351 族实时过滤）+ `data-state-value` 源码反查回显 |
| Radix UI Listbox（MIT）：键盘导航、焦点与 aria 语义 | 原生 `<select>` 的 ArrowUp/ArrowDown/Enter/Escape/输入前缀定位 + `aria-label` / `title` / `data-atom`，不另造可访问性更差的自定义列表 |
| `awesome-design-md`（MIT/Apache）：`DESIGN.md` + `preview.html` + `preview-dark.html` 三件套验收规格写法 | `DESIGN.md` + `docs/reports/icon-candidates-preview.html` 亮暗对照；9 组合最低对比度 5.11:1（≥4.5:1） |

**「无参考来源、从 0 自生成」的呈现零件数 = 0**：字体搜索过滤与下拉精修均挂接上述规范与既有 `text-color-control` / `FontBook` / `Ribbon*` 原子；`verify-contracts` 静态断言全部呈现零件已登记来源。

**v0.1.3 向前核查补记**：覆盖全部 46 个已落地控件（29 文本段落 + 12 结构化 + 5 页面级），新增页面级 5 控件仅自建 Ribbon 展示层 `RibbonPageControls`，命令仍经 `TypeStoryRibbonCommand` → `preparePureSyntaxCommand` 唯一通路、按钮态仍由 `inspectTypstTextContext` 源码反查；`.typk` 生命周期复用既有 `fflate` 依赖与 typst-pack v2 标准布局，Backstage v0.1.3 点亮位置复用同一 `typestoryPackage` IPC 原子，无第二模型与第二套实现；「无参考自生成且未挂接原子、无台账原因」= **0**。

## v0.1.5 阶段一 · Legacy Audit 扩展（30–49，全部已落地控件回溯审计）

范围：v0.1.2 阶段二结构化 12 项（#30–#41）、v0.1.3 页面级 5 项（#42–#46）、v0.1.5 阶段一启用 3 项（#47–#49）。只更正呈现层与数据来源，**不重做 `TypeStoryRibbonCommand` 通路、不重写纯函数语法变换、不改按钮态源码反查**（`inspectTypstTextContext`）。

| # | Control ID | Original source | Base / reference counterpart | Verdict | Correction | Status |
|---|---|---|---|---|---|---|
| 30 | `ts-cmd-insert-table` | self-built Ribbon 表单 | `insertTable` 纯语法变换 → `SourceCommandPlan` | A | 复用同一校验/应用通路与 `inspectTypstTextContext` 反查 | Accepted exception (presentation only) |
| 31 | `ts-cmd-table-columns` | self-built Ribbon `<select>` | `setTableColumns` → `rewriteTableColumns` | A | 同上；数据源为源码反查 `tableColumns` | Accepted exception (presentation only) |
| 32 | `ts-cmd-edit-table` | self-built 入口按钮 | 底座表格编辑器 `TableEditorModal`（`TableSpreadsheetGrid` + 跨格拖选） | **A** | 只做入口桥接 `typestory:open-table-editor` → `tableEditorController.openSelectedTable()`，不重写表格 UI | **Reused** |
| 33 | `ts-cmd-image-path` / `ts-cmd-insert-image` | self-built 表单 | `insertImage` 纯语法变换（`parseTypeStoryImageInsert` 校验） | A | 同一 `SourceCommandPlan` 通路 | Accepted exception (presentation only) |
| 34 | `ts-cmd-image-width` / `ts-cmd-image-width-set` | self-built `<select>` | `setImageWidth` → `rewriteImageWidth` | A | 数据源为源码反查 `imageWidth` | Accepted exception (presentation only) |
| 35 | `ts-cmd-insert-caption` | self-built 输入 + 按钮 | `insertFigureCaption` → `insertFigureCaptionPlan` | A | 数据源为源码反查 `figureCaption` | Accepted exception (presentation only) |
| 36 | `ts-cmd-insert-label` | self-built 按钮 | 底座 `createInsertMenuEdit('label')` | **A** | 直接复用底座 insert-menu 纯变换 | **Reused** |
| 37 | `ts-cmd-insert-link` | self-built 输入 + 按钮 | 底座 `createInsertMenuEdit('link')` | **A** | 同上 | **Reused** |
| 38 | `ts-cmd-insert-math-inline` / `ts-cmd-insert-math-block` | self-built 按钮 | 底座 `createInsertMenuEdit('inline-math' / 'block-math')` | **A** | 同上（`mathDelimiterState` 反查） | **Reused** |
| 39 | `ts-cmd-insert-toc` | self-built 按钮 | 底座 `createInsertMenuEdit('outline')` | **A** | 同上 | **Reused** |
| 40 | `ts-cmd-insert-footnote` | self-built 按钮 | 底座 `createInsertMenuEdit('footnote')` | **A** | 同上 | **Reused** |
| 41 | `ts-cmd-insert-reference` | self-built 按钮 | 底座 `createInsertMenuEdit('reference')` | **A** | 同上 | **Reused** |
| 42 | `ts-cmd-page-margin` | self-built `<select>` | `#set page(margin:)` 纯语法 + 源码反查 `pageMargin` | A | 同一 `SourceCommandPlan` 通路 | Accepted exception (presentation only) |
| 43 | `ts-cmd-page-layout` | self-built `<select>` | `#set page(paper:)` 纯语法 + 源码反查 `pageLayout` | A | 同上 | Accepted exception (presentation only) |
| 44 | `ts-cmd-doc-title` | self-built 输入框 | `#set document(title:)` 纯语法 + 源码反查 `documentTitle` | A | 同上 | Accepted exception (presentation only) |
| 45 | `ts-cmd-insert-include` | self-built 输入 + 按钮 | `#include` 纯语法（`insertInclude` 校验路径） | A | 同上 | Accepted exception (presentation only) |
| 46 | `ts-cmd-switch-file` | self-built `<select>` | `typestoryPackage.listFiles()`（既有 IPC） | B（数据源） | 数据源改为 `.typk` 真实文件清单，不新建文件列表模型 | **Fixed** |
| 47 | `ts-cmd-toggle-navigation-pane` | v0.1.5 新按钮（视图 → 显示） | 底座 `WorkspaceSidebarTools`（大纲 `requestSyncedDocumentSymbols` + `normalizeDocumentOutline`；缩略图 `SlidesSidebar` + `slidesWorkspace`） | **A** | 只发视图呈现命令 `toggleNavigationPane`；窗格内容**直接复用底座零件**（`initialTool="outline"` 默认展开大纲），不新写大纲解析或缩略图 | **Reused** |
| 48 | `ts-cmd-nav-view-outline` | v0.1.5 新按钮（视图 → 显示） | 底座 `useOutlineSidebarViewPreference`（`outlineSidebarView.view`） | **A** | 只发 `setNavigationPaneView:outline`；视图偏好仍落唯一偏好源（localStorage 既有偏好） | **Reused** |
| 49 | `ts-cmd-nav-view-thumbnails` | v0.1.5 新按钮（视图 → 显示） | 底座 `SlidesSidebar` + `useSlidesWorkspace({ enabled: view === 'thumbnails' })` | **A** | 只发 `setNavigationPaneView:thumbnails`；缩略图复用底座 `SlidesSidebar`，不新写渲染 | **Reused** |

### v0.1.5 阶段一审计结论

- Controls audited: **49**（29 文本段落 + 12 结构化 + 5 页面级 + 3 视图 / 显示）。
- 「无参考自生成且未挂接原子、台账无原因」= **0**。
- 未重做 `TypeStoryRibbonCommand` 通路、未重写纯函数语法变换（`typestory-ribbon-syntax.ts`）、未改按钮态反查（`inspectTypstTextContext`）；v0.1.5 新增的按钮态字段 `navigationPaneVisible` / `navigationPaneView` 由既有 `publishState` 回送并在 `RibbonViewControls` 以 `aria-pressed` 回显。
- 新增 3 个控件只在既有「视图」选项卡的「显示」分组内，**不新增选项卡、不改七个选项卡名称与顺序**；「视图模式」分组仍为占位（归属 v0.2.0 特色线演示互通）。

## v0.1.5 阶段二 · Legacy Audit 扩展（50–56，编辑动作层）

| # | 控件 / 呈现 | 来源参照 | 数据 / 命令通路 | 复用判据 | 复用说明 | 结论 |
|---|---|---|---|---|---|---|
| 50 | `ts-cmd-paste`（开始 → 剪贴板） | Word 剪贴板组范式 | `pasteClipboard` dispatch → 底座 `clipboardController.paste({ mode:'smart' })`；主进程 `contentImport.readClipboard` 全负载（自有 MIME 携带 Typst 源） | **A** | 复用既有剪贴板控制器与 IPC 原子，无第二剪贴板模型 | **Reused** |
| 51 | `ts-cmd-cut`（开始 → 剪贴板） | 同上 | `cutSelection` dispatch → 底座 `cutDocumentSelection()` | **A** | 同上 | **Reused** |
| 52 | `ts-cmd-copy`（开始 → 剪贴板） | 同上 | `copySelection` dispatch → 底座 `copyDocumentSelection()` | **A** | 同上 | **Reused** |
| 53 | 替换行 + `ts-find-replace-input` / `ts-find-replace-one` / `ts-find-replace-all`（编辑面查找面板） | Word「查找和替换」对话框范式（面板内替换行，非 Ribbon 按钮） | `replaceAll` / `replaceOne` → 宿主回调 `applyDocumentFindReplace` → `validateDocumentSourceCommandCandidate → applySourceCommandPlanPreservingSelection` | **A**（通路复用）/ self-built 展示层（Accepted exception: presentation only） | 复用底座 `useDocumentFind` + 唯一语法补丁通路；陈旧偏移防护（替换前校验目标原文） | **Reused** |
| 54 | `ts-cmd-undo` / `ts-cmd-redo` 按钮态显式化 | Word 撤销按钮置灰范式 | 仓库新增 `canUndo()` / `canRedo()`（Monaco undo-redo service 按 resource 反查）→ `publishState` 回送 → `aria-disabled` 回显 | **A** | 复用同一 Monaco 撤销栈，不建快照栈；按钮保持可点击避免态回读竞态 | **Reused** |
| 55 | `ts-backstage-action-export-create-pdf-xps`（Backstage 导出槽位） | Word「创建 PDF/XPS」范式 | `openExportTool` dispatch → `exportController.openExportTool()` → 既有 `ExportToolModal` | **A** | 复用既有导出对话框 / 执行 / 预览原子，不改导出内核、不新增格式 | **Reused** |
| 56 | 导出覆盖确认（主进程 `resolveNonClobberPath`） | Word 覆盖确认范式 | 快速导出（无显式目标）存在同名时自动追加 `-1` / `-2` 序号；显式目标路径走系统对话框 | **B**（行为层） | 不新增对话框组件；系统对话框确认属人工验收项（`nativeDialogVerified=false` 如实保留） | **Reused** |

### v0.1.5 阶段二审计结论

- Controls audited: **56**（29 文本段落 + 12 结构化 + 5 页面级 + 3 视图 / 显示 + 7 编辑动作层）。
- 「无参考自生成且未挂接原子、台账无原因」= **0**。
- 未重做 `TypeStoryRibbonCommand` 通路、未重写纯函数语法变换、未改按钮态源码反查；新增 `copySelection` / `cutSelection` / `pasteClipboard` / `openExportTool` 均为既有 dispatch 命令集的扩展，落在同一 `onApply` 分派器内。
- Lucide (ISC) 图标 41 → **44 枚**（新增 copy / scissors / clipboard-paste，ISC 许可保留），`NOTICE.md` 已同步。

## v0.1.6 步骤 3 · Legacy Audit 扩展（57–70，新增点亮控件回溯审计）

> 纪律不变：先查本表再接原子；本轮 14 个新控件全部落在既有唯一语法补丁通路上，
> 呈现层由 `RibbonV016Controls.tsx` 提供，没有第二套等价 UI。

| # | Control ID | Original source | Base / reference counterpart | Verdict | Correction | Status |
|---|---|---|---|---|---|---|
| 57 | `ts-cmd-font-grow`（开始 → 字体） | Word「增大字号」范式 | `stepFontSize: grow` → `prepareV016SyntaxCommand` → 唯一 `SourceCommandPlan` 通路 | **A**（通路复用）/ self-built 展示层 | 与既有 `setFontSize` 同一 `#text(size:)` 形状；需选区，边界只提示不写补丁 | **Reused** |
| 58 | `ts-cmd-font-shrink`（开始 → 字体） | Word「减小字号」范式 | `stepFontSize: shrink` → 同一通路 | **A** | 同上 | **Reused** |
| 59 | `ts-cmd-find`（开始 → 编辑） | Word「查找」范式 | `openFindPanel` → 底座 `useDocumentFind().open()` | **A** | 只打开底座既有面板，不新写查找实现；不产生语法补丁，故不计入点亮率 | **Reused** |
| 60 | `ts-cmd-replace`（开始 → 编辑） | Word「替换」范式 | `openReplacePanel` → 底座 `useDocumentFind().openReplace()` → `applyDocumentFindReplace` 唯一通路 | **A** | 复用底座替换行与陈旧偏移防护；对话框 → 语法补丁 → 渲染 → 撤销闭环成立 | **Reused** |
| 61 | `ts-cmd-page-break`（插入 → 页面） | Word「分页」范式 | `insertBreak: page` → 底座 `createInsertMenuEdit('page-break')` | **A** | 直接复用底座插入菜单原子，不写第二套分页变换 | **Reused** |
| 62 | `ts-cmd-blank-page`（插入 → 页面） | Word「空白页」范式 | `insertBlankPage` → `prepareV016SyntaxCommand`（两个非 weak `#pagebreak()`） | **C**（底座无等价原子） | 纯函数语法补丁；与分页符区分，真实编译出一页空白 | **Accepted exception** |
| 63 | `ts-cmd-cross-reference-insert`（插入 → 链接） | Word「交叉引用」范式 | `insertCrossReference` → `@label` 纯函数补丁；目标列表由 `inspectV016Context` 从源码反查 | **C** | 不建第二份文档模型；无标签时禁用并说明原因 | **Accepted exception** |
| 64 | `ts-cmd-page-number`（插入 → 页眉和页脚） | Word「页码」范式 | `setPageNumbering` → 前导区 `#set page(numbering:)` | **C** | 与既有 `setPageMargin` / `setPageLayout` 同一 `upsertPreambleSetting` 通路 | **Accepted exception** |
| 65 | `ts-cmd-columns`（布局 → 页面设置） | Word「分栏」范式 | `setPageColumns` → 前导区 `#set page(columns:)` | **C** | 同上；当前值从源码反查回显 | **Accepted exception** |
| 66 | `ts-cmd-breaks`（布局 → 页面设置） | Word「分隔符」范式 | `insertBreak: page / column` → `#pagebreak()` / `#colbreak()` | **C** | 分节符本轮不接；按钮态按光标相邻记号反查 | **Accepted exception** |
| 67 | `ts-cmd-indent-left`（布局 → 段落） | Word 段落「左缩进」数值字段 | `setIndentLeft` → `#block(inset: (left: ...))` | **C** | 长度字面量由 `isPlausibleTypstLength` 约束；已在 block 内时合并参数而非嵌套 | **Accepted exception** |
| 68 | `ts-cmd-indent-right`（布局 → 段落） | Word 段落「右缩进」数值字段 | `setIndentRight` → `#block(inset: (right: ...))` | **C** | 同上 | **Accepted exception** |
| 69 | `ts-cmd-space-before`（布局 → 段落） | Word 段落「段前」数值字段 | `setSpaceBefore` → `#block(above: ...)` | **C** | 同上 | **Accepted exception** |
| 70 | `ts-cmd-space-after`（布局 → 段落） | Word 段落「段后」数值字段 | `setSpaceAfter` → `#block(below: ...)` | **C** | 同上 | **Accepted exception** |
