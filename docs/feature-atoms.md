# TypeStory 功能原子白名单台账（v0.1.5 阶段二 · 注册层单一真源）

> 单一真源：`packages/editor-host/src/typestory-feature-registry.ts`（`TYPESTORY_FEATURE_ATOMS` + `TYPESTORY_FEATURE_WHITELIST` + `isFeatureEnabled` + `assertFeatureRegistryConsistency`）。
> 分工：`feature-atoms.md`（底座一等入口启不启用 · 减法白名单）/ `ui-atoms.md`（呈现零件来源）/ `capability-map.md`（语法能力面→按钮·交集）/ `backstage-slots.md`（位置骨架与资料资产）。
> **不删 Tylina 底座源码**（MIT 自有底座，已内嵌/子模块引入；删文件破坏构建、升级路径并撞「不改 Tylina 编译/字体通路」禁令）；只在注册点按白名单挡掉未启用原子。

## 1. 全量原子清单（已启用·白名单批准 / 未启用·隔离）

状态与批准依据完全对齐注册层 `TYPESTORY_FEATURE_ATOMS`；每条含来源文件+行号、注册点、依赖与摘除影响面。状态词：**已启用·白名单批准** / **隔离 · 未启用**（代码登记为 `enabled` / `isolated`）。

| 原子 ID | 名称 | 来源项目与许可 / 文件+行号 | 注册点（全挂载点） | 状态 | 批准依据（四条取舍判据 + Word 范式） | 归属轮次 | 启用前置条件 | 依赖 / 摘除影响面 |
|---|---|---|---|---|---|---|---|---|
| `document-editing-core` | 文档点选与语法补丁编辑核心 | Tylina (MIT) / `packages/editor/src/app/app-surface.tsx:95,114` | main、document-input-bridge、source-repository | 已启用·白名单批准 | ①③④：语法真源、Word 编辑核心、基础必需 | v0.1.0 | — | `typst-compile-preview`；摘除即无编辑 |
| `typst-compile-preview` | 真实编译预览与错误降级 | Tylina (MIT) / `apps/desktop/src/main/index.ts:461` | main、document-surface | 已启用·白名单批准 | ①③：唯一视觉真源 | v0.1.0 | — | —；摘除即无法渲染 |
| `ribbon-home-controls` | 开始选项卡 29 控件 | TypeStory (BSL 1.1) / `RibbonHomeControls.tsx:166` | main-ribbon:home | 已启用·白名单批准 | ①②③④ | v0.1.1 | — | `document-editing-core` |
| `ribbon-structured-controls` | 结构化元素 12 按钮 | TypeStory (BSL 1.1) / `RibbonStructuredControls.tsx:100` | main-ribbon:insert/references | 已启用·白名单批准 | ①②④ | v0.1.2 | — | `document-editing-core` |
| `ribbon-page-controls` | 页面级 5 控件 | TypeStory (BSL 1.1) / `RibbonPageControls.tsx:22` | main-ribbon:layout | 已启用·白名单批准 | ①②④ | v0.1.3 | — | `document-editing-core` |
| `typk-single-file-lifecycle` | `.typk` 单文件全生命周期 | TypeStory (BSL 1.1) + typst-pack (MIT/Apache-2.0) + fflate (MIT) / `service.ts:1`, `window-lifecycle.ts:6` | main、ipc、backstage:save-as、file-association | 已启用·白名单批准 | ③：产品硬红线 | v0.1.3 | — | `document-editing-core` |
| `backstage-v013-slots` | Backstage 归属位置 | TypeStory (BSL 1.1) / `BackstageControls.tsx:1` | backstage:info/save-as/change-type | 已启用·白名单批准 | ②③：单文件生命周期归 Backstage | v0.1.3 | `typk-single-file-lifecycle` | `typk-single-file-lifecycle` |
| `appearance-theme` | 三皮肤三模式 | TypeStory (BSL 1.1) / `appearance.ts:30` | main-ribbon:appearance、first-frame | 已启用·白名单批准 | ③：两层 token 单一解析层 | v0.1.2 | — | — |
| `single-instance` | 单实例与文件转发 | Tylina (MIT) / `window-lifecycle.ts:13` | main、open-file、second-instance | 已启用·白名单批准 | ③ | v0.1.0 | — | `typk-single-file-lifecycle` |
| `presentation-refinement` | 下拉/浮层呈现层精修 | TypeStory (BSL 1.1) / `shell.css:1` | main-ribbon、backstage | 已启用·白名单批准 | ③：只改呈现 token | v0.1.4 | — | `appearance-theme` |
| `navigation-pane-outline` | 导航窗格 · 大纲（视图 → 显示 → 导航窗格） | Tylina (MIT) / `sidebar-tools.tsx:1`, `app-surface.tsx:1`；TypeStory (BSL 1.1) / `RibbonViewControls.tsx:1` | main-ribbon:view、app-surface:ts-nav-pane、ribbon:viewCommands、workspace:outlineViewPreference | 已启用·白名单批准（隔离登记 → 本轮批准） | ①②③④：大纲取自底座 `requestSyncedDocumentSymbols` + `normalizeDocumentOutline`（不新写解析）；Word「视图 → 显示 → 导航窗格」范式；只读呈现不改源码；基础编辑必需 | v0.1.5 | 隔离登记后经白名单批准（本轮完成） | `document-editing-core`；摘除仅失去导航窗格 |
| `page-thumbnails` | 导航窗格 · 页面缩略图（同位置切换） | Tylina (MIT) / `sidebar-tools.tsx:1`, `slides-sidebar.tsx:1`, `outline-view-preference.ts:1` | main-ribbon:view、app-surface:ts-nav-pane、workspace:slidesWorkspace | 已启用·白名单批准（隔离登记 → 本轮批准） | ①②③：缩略图复用底座 `SlidesSidebar` + `slidesWorkspace`（不新写缩略图实现）；Word 导航窗格同位置大纲 / 缩略图切换；只读预览不破单文件 | v0.1.5 | 隔离登记后经白名单批准（本轮完成） | `navigation-pane-outline`；摘除后缩略图不可用、大纲不受影响 |
| `standard-keyboard-shortcuts` | 标准键盘快捷键（全局命令绑定，不新增按钮） | TypeStory (BSL 1.1) / `use-standard-shortcuts.ts:1`；Tylina (MIT) / `keyboard-shortcuts.ts:1`, `keyboard-controller.ts:1` | editor:window-keydown、shortcut:ctrl+s、shortcut:ctrl+f、shortcut:ctrl+b/i/u、shortcut:ctrl+z/y | 已启用·白名单批准（隔离登记 → 本轮批准） | ①②③④：复用既有 `.typk` 保存、查找面板、`TypeStoryRibbonCommand` 与 `editorCommands`；Word 标准键位；不新建命令通路；基础编辑必需 | v0.1.5 | 隔离登记后经白名单批准（本轮完成） | `document-editing-core`；摘除后快捷键失效、Ribbon 按钮仍可用 |
| `rich-diagnostic-notice` | 富错误诊断（中文位置 + 类别 + 解释 + 建议） | TypeStory (BSL 1.1) / `compile-diagnostic.ts:1`, `editor-availability-notices.tsx:1` | app-surface:compile-notice、editor:compile-status | 已启用·白名单批准（隔离登记 → 本轮批准） | ①③④：只把编译错误文本翻译成可读中文（纯函数），保留上一帧与可继续输入；不改编译通路、不引入第二模型 | v0.1.5 | 隔离登记后经白名单批准（本轮完成） | `typst-compile-preview`；摘除后退回原始英文错误串 |
| `clipboard-actions` | 剪贴板按钮（粘贴 / 剪切 / 复制，保格式） | Tylina (MIT) / `clipboard/controller.ts:1`；TypeStory (BSL 1.1) / `RibbonHomeControls.tsx:51` | main-ribbon:clipboard、editor:system-clipboard、ipc:content-import-read-clipboard | 已启用·白名单批准 | ①②③④：复用底座剪贴板控制器与自有 MIME Typst 源通路（不建第二剪贴板模型）；Word 剪贴板组范式；外部纯文本粘贴降级为转义文本；基础编辑必需 | v0.1.5 | 底座剪贴板控制器（既有） | `document-editing-core`；摘除后退回仅 Ctrl+X/C/V 原生事件通路 |
| `find-replace` | 查找替换面板（替换落语法补丁） | Tylina (MIT) / `document/find/*`；TypeStory (BSL 1.1) / `App.tsx:applyDocumentFindReplace` | document-pane:find-panel、preview-pane:find-panel、shortcut:ctrl+f、shortcut:ctrl+h | 已启用·白名单批准 | ①②③④：复用底座 `useDocumentFind` 与唯一 `SourceCommandPlan` 通路（validate → apply，含陈旧偏移防护）；Word「查找和替换」面板范式，不把源码面板当界面；正则 / 全字匹配按判据④归不能实现清单；基础编辑必需 | v0.1.5 | 底座查找面板（既有） | `document-editing-core`；摘除后退回仅查找（底座），替换不可用 |
| `export-dialog-slot` | 导出对话框槽位（Backstage 导出点亮 + 覆盖保护） | Tylina (MIT) / `export/tool-ui.tsx:1`；TypeStory (BSL 1.1) / `ShellSkeleton.tsx:1`, `export/service.ts:resolveNonClobberPath` | backstage:export:create-pdf-xps、editor:export-tool-modal、main:export-service | 已启用·白名单批准 | ①②③④：复用既有导出对话框与执行通路（不改内核、不新增格式）；Word「创建 PDF/XPS」范式，Backstage 随之关闭；快速导出自动序号不静默覆盖；草稿映射不污染原 `.typk` | v0.1.5 | 导出服务（既有） | `typst-compile-preview`；摘除后导出槽位退回占位、底层通路保留 |
| `ai-assistant` | AI 对话侧栏 / 魔法星入口 | Tylina (MIT) / `workspace-agent/runtime.tsx:1`, `chrome.tsx:229` | chrome:agentButton、getting-started:onAgent、interaction-shell:agentApi、settings:agent、quick-insert:ai、command:menu.agent、route:workspace-agent | **未启用·隔离** | ①③：无 Typst 语法模型、需外部服务与密钥，冲突单文件与真源 | v0.2.0 特色线 | 真源与权限边界确认、无外部密钥请求 | `workspaceAgent` preload；摘除零影响 |
| `split-source-surface` | 双栏 / 源码默认入口 | Tylina (MIT) / `App.tsx:591`, `chrome.tsx:263`, `app-surface.tsx:152` | chrome:modeButton、app-surface:ConnectedSourcePane、editor-state:mode、command:mode.switch、settings:source | **未启用·隔离** | ③⑨：默认路径不接触源码；源码入口保留「高级/需要时」 | v0.1.5 复核 | 显式高级入口与源码边界确认 | `ConnectedSourcePane`；摘除零影响 |
| `workspace-sidebar` | 工作区目录侧栏 | Tylina (MIT) / `chrome.tsx:274`, `app-surface.tsx:105,112` | chrome:workspaceSidebarTopToggle、app-surface:WorkspaceSidebar、getting-started:onWorkspace | **未启用·隔离** | ③⑧：目录型工作区泄漏破 `.typk` 红线 | 永久排除（用户可见层） | 不恢复 | workspace persistence；摘除零影响 |
| `slides-mode` | 演示 / 幻灯片模式 | Tylina (MIT) / `chrome.tsx:241` | chrome:slidesModeButton、command:slides.mode、route:slides | **未启用·隔离** | ②④：Word 范式非常驻位、非基础必需 | v0.2.0 特色线 | 演示互通方案确认 | `slidesWorkspace`；摘除零影响 |
| `version-history` | 版本历史记录按钮 | Tylina (MIT) / `chrome.tsx:252` | chrome:historyButton、backstage:info:version-history、command:history.open | **未启用·隔离** | ②④：非基础必需，单文件历史需另案 | v0.2.x 特色线 | 单文件历史方案确认 | `workspaceHistoryService`；摘除零影响 |
| `review-comment-controls` | 审阅批注/修订浮层控件 | Tylina (MIT) / `selection-toolbar.tsx:186`, `chrome.tsx:205` | selection-toolbar:agent、backstage:info:protect-document、command:review | **未启用·隔离** | ①④：Typst 无原生修订标记，`state` 只存锚点与补丁提案 | v0.1.9 | 审阅 sidecar 方案与权限确认 | `documentIntelligence`；摘除零影响 |
| `selection-agent-menu` | 选区 AI 魔法星菜单 | Tylina (MIT) / `selection-agent-menu.tsx:39` | selection-toolbar:documentSelectionAgentControl、shortcut:agent | **未启用·隔离** | ①③：同 `ai-assistant` | v0.2.0 特色线 | 同 `ai-assistant` | `workspaceAgent`；摘除零影响 |
| `quick-insert-ai` | 快速插入 AI 入口 | Tylina (MIT) / `quick-insert/runtime.tsx:123` | quick-insert:runtime、shortcut:quickInsert | **未启用·隔离** | ①③：AI 入口未批准，非 AI 语法插入由 Ribbon 承担 | v0.2.0 特色线 | 同 `ai-assistant` | `workspaceAgent`；摘除零影响 |
| `agent-settings` | 外部 Agent 连接设置 | Tylina (MIT) / `settings/agent-settings.tsx:30` | settings:agent、onManageAgentConnections | **未启用·隔离** | ③⑦：不接外部密钥/网络/SDK | v0.2.0 特色线 | 权限模型确认 | `workspaceAgent`；摘除零影响 |
| `template-gallery-onboarding` | 首启「浏览模板库」按钮 | Tylina (MIT) / `getting-started.tsx:44`, `app-surface.tsx:289` | getting-started:onTemplates、command:templates.browse | **未启用·隔离** | ②④：非基础必需，云端模板冲突单文件 | v0.2.0 特色线 | 本地模板包方案确认 | `templateGallery`；摘除零影响 |
| `topbar-search-autosave` | 顶栏搜索与自动保存指示 | Tylina (MIT) / `chrome.tsx:165` | chrome:titlebar、topbar:search | **未启用·隔离** | ②③：Word 顶栏不属 Ribbon 范式；保存由 `.typk` 原子写回承担 | v0.1.10 办公收尾层 | 收尾层方案确认 | —；摘除零影响 |

## 2. 白名单一致性断言输出

`npm run verify:all` → `component.shell-ssr` → `verify-feature-atoms.mjs`：

```
[feature-atoms] PASS mountPoints=12
```

- 批准原子（白名单）= 17；隔离原子 = 11；`assertFeatureRegistryConsistency().violations = []`。
- 未启用原子在所有挂载点（含诊断/测试态弹窗）的**注册点 = 0**；已批准原子入口齐全（29 + 12 + 5 控件 + v0.1.5 视图 / 显示 3 控件 + 编辑动作层 7 项（剪贴板 3 按钮、替换行 3 控件、导出槽位 1 按钮）、Backstage 6 处 + 导出槽位点亮、`.typk` 生命周期、3×3 外观、导航窗格 / 页面缩略图、标准快捷键、富错误诊断）。
- **v0.1.5 阶段一白名单批准流程**：4 枚原子（`navigation-pane-outline`、`page-thumbnails`、`standard-keyboard-shortcuts`、`rich-diagnostic-notice`）先按「隔离 · 未启用」登记（注册点为 0），再按四条取舍判据 + Word 交互范式逐项批准为「已启用 · 白名单批准」并接入挂载点；**全部复用底座既有能力，未新写等价实现**（大纲 `WorkspaceSidebarTools` + `normalizeDocumentOutline`、缩略图 `SlidesSidebar` + `slidesWorkspace`、快捷键 `keyboard-shortcuts` / `keyboard-controller` + `editorCommands`、诊断 `compile-diagnostic` 纯函数 enrich + 既有 `EditorAvailabilityNotices`）。本轮无「确需自建」项。
- **v0.1.5 阶段二白名单登记**：3 枚原子（`clipboard-actions`、`find-replace`、`export-dialog-slot`）直接按白名单批准入账——三者全部复用底座既有通路（剪贴板控制器 / `useDocumentFind` + `SourceCommandPlan` / 导出对话框 + 执行服务），属既有能力的入口收口与呈现接线，无新等价实现、无「确需自建」项；正则 / 全字匹配按四条取舍判据④不入（`word-feature-coverage.md` §2）。

## 3. 残影根因与五项摘注册实证（P0-1B / P0-1D）

| 残影 | 根因（文件+行号） | 判定 | 五项摘注册前后实测 |
|---|---|---|---|
| AI 对话侧栏 / 魔法星 | `chrome.tsx:229` `agentButton`（IconSparkles）、`getting-started.tsx:47` `打开 AI 助手`、`app-surface.tsx:115,295` `workspaceAgent` 接线、`selection-toolbar.tsx:185` 选区 AI 菜单、`settings:agent` | **应用内诊断/引导面板曾挂底座一等入口**（非一次性留证夹具；冷启动留证图如实记录该残影） | 摘前：DOM `.agentButton` + 引导「打开 AI 助手」+ 选区 AI 菜单存在；摘后：五项（DOM 入口 / 命令注册 / 快捷键 / 状态存储 / 路由）= 0，白名单 `ai-assistant` 隔离 |
| 双栏 / 源码入口 | `chrome.tsx:263` `modeButton`（IconColumns2）、`App.tsx:591` `editorState.mode === 'split' \|\| 'source'`、`app-surface.tsx:152` `SplitSurface` | 应用内常驻入口（同属底座一等入口） | 摘前：`shouldShowSplitSurface` 可真、`chrome.modeButton` 存在；摘后：五项 = 0，源码入口仍保留为「高级/需要时」底座能力 |
| 冒烟弹窗五枚按钮（单栏/页面、双栏、版本历史、批注/审阅、AI 魔法星） | `chrome.tsx:229,241,252,263,274` 的 `AppTitlebar` 控制列 + `getting-started.tsx:44,47,50` | **应用内诊断/引导面板挂了底座功能入口**（不是测试脚本注入夹具；`coldstart-smoke.mjs` 仅读 DOM，见 `:71`） | 摘前：`AppTitlebar` 功能按钮 5 枚、引导页功能动作 3 个；摘后：`AppTitlebar` 功能按钮 = 0（仅纯缩放诊断复位保留），引导页为**纯诊断态、功能入口数 = 0**（仅「知道了」），五项全部隔离 |

## 4. 挂载点覆盖表

| 挂载点类别 | 覆盖位置 | 白名单控制方式 |
|---|---|---|
| 主 Ribbon | `ShellSkeleton.tsx` 7 选项卡 / 29 + 12 + 5 控件 + v0.1.5「视图 → 显示」3 控件（不新增选项卡） | 批准原子实现；无未启用入口 |
| Backstage | `ShellSkeleton.tsx` 4 页 / v0.1.3 点亮 6 处 | 未归属位置 `aria-disabled` + `data-owner`，零功能按钮 |
| 侧栏 / 浮层 | `chrome.tsx`、`app-surface.tsx`、`selection-toolbar.tsx`、`getting-started.tsx` | `isFeatureEnabled` 注册点门禁 |
| 快捷键 / 命令 / 路由 | `App.tsx`、`typestory-ribbon.ts` 命令枚举、preload IPC | 未启用原子不出现在 TypeStory 命令枚举/路由 |
| 诊断与测试态弹窗 | `getting-started.tsx`（纯诊断态）、`AppTitlebar`（功能控制列 0） | `chrome.tsx` 五项 `isFeatureEnabled` 门禁 + `getting-started.tsx` 回调摘除 |

## 5. 资料资产（只登记不实现，继承）

内置 AI 对话框、API 接口、稳定版「检查更新」入口与官网下载链接（v0.1.10）均为文字登记；无空壳命令、占位 API、隐藏可点假入口、新依赖或密钥/网络请求配置。

## 6. v0.1.6 步骤 3 新增原子（7 枚，全部已启用·白名单批准）

> 单一真源仍为 `packages/editor-host/src/typestory-feature-registry.ts`；本节只同步台账。
> 共同约束：全部经既有 `prepareSourceCommand → validate → applySourceCommandPlan` 唯一通路落语法补丁；
> 分页符复用底座 `createInsertMenuEdit('page-break')`，不写第二套等价变换。

| 原子 ID | 名称 | 来源项目与许可 / 文件+行号 | 注册点（全挂载点） | 状态 | 批准依据（四条取舍判据 + Word 范式） | 归属轮次 | 启用前置条件 | 依赖 / 摘除影响面 |
|---|---|---|---|---|---|---|---|---|
| `ribbon-break-controls` | 分页 / 空白页 / 分隔符（`#pagebreak` / `#colbreak`） | TypeStory (BSL 1.1) / `packages/editor-host/src/typestory-ribbon-syntax-v016.ts:1`；Tylina (MIT) / `packages/editor/src/editor/insert-menu.ts` page-break | main-ribbon:insert:页面、main-ribbon:layout:页面设置 | 已启用·白名单批准 | ①②③④：Typst 分页/分栏语法可表达；分页符复用底座原子 | v0.1.6 | — | `document-editing-core`；摘除即失去分页/空白页/分隔符 |
| `ribbon-page-numbering` | 页码（`#set page(numbering:)`） | TypeStory (BSL 1.1) / `typestory-ribbon-syntax-v016.ts:1` | main-ribbon:insert:页眉和页脚 | 已启用·白名单批准 | ①②③④：前导区 `#set page` 纯语法补丁，页码由真实编译渲染 | v0.1.6 | — | `ribbon-page-controls`；摘除即失去页码 |
| `ribbon-page-columns` | 分栏（`#set page(columns:)`） | TypeStory (BSL 1.1) / `typestory-ribbon-syntax-v016.ts:1` | main-ribbon:layout:页面设置 | 已启用·白名单批准 | ①②③④：对应 README「多栏文本」；前导区纯语法补丁 | v0.1.6 | — | `ribbon-page-controls`；摘除即失去分栏 |
| `ribbon-font-size-step` | 增大 / 减小字号（`#text(size:)` 步进） | TypeStory (BSL 1.1) / `typestory-ribbon-syntax-v016.ts:1` | main-ribbon:home:字体 | 已启用·白名单批准 | ①②③④：与既有 `setFontSize` 同一 wrap 形状；需选区，边界只提示不写补丁 | v0.1.6 | — | `ribbon-home-controls`；摘除即失去字号步进 |
| `ribbon-paragraph-metrics` | 段落左/右缩进与段前/段后（`#block(inset/above/below)`） | TypeStory (BSL 1.1) / `typestory-ribbon-syntax-v016.ts:1` | main-ribbon:layout:段落 | 已启用·白名单批准 | ①②③④：段落级度量用 `#block` 包裹表达；已在 block 内时合并参数而非嵌套 | v0.1.6 | — | `ribbon-page-controls`；摘除即失去段落度量字段 |
| `ribbon-cross-reference-picker` | 交叉引用目标选择（`@label`） | TypeStory (BSL 1.1) / `typestory-ribbon-syntax-v016.ts:1` | main-ribbon:insert:链接 | 已启用·白名单批准 | ①②③④：目标列表从当前源码 `<label>` 反查，不建第二份文档模型；无标签时禁用并说明原因 | v0.1.6 | — | `ribbon-structured-controls`；摘除即失去交叉引用下拉 |
| `ribbon-find-replace-buttons` | 查找 / 替换按钮（打开底座既有面板） | Tylina (MIT) / `packages/editor/src/document/find/use-document-find.ts:1`；TypeStory (BSL 1.1) / `packages/editor/src/App.tsx` | main-ribbon:home:编辑、shortcut:ctrl+f、shortcut:ctrl+h | 已启用·白名单批准 | ①②③④：只打开底座既有面板，不新写查找实现；替换经唯一 `SourceCommandPlan` 通路落补丁 | v0.1.6 | — | `find-replace`；摘除后查找/替换退回仅快捷键 |

**本轮明确不新增原子的两项**（如实登记，不臆造）：

- 清除格式：底座 `SourceCommandKind` 没有可信等价 AST 命令；自写「拆包」纯函数会引入第二套格式语义，本轮不接。
- 符号面板：底座符号面板的插入走 Monaco 文本编辑而非唯一补丁通路；自写第二套符号面板违反「同一能力禁止两套实现」，本轮不接。
