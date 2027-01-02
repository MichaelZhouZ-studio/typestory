/**
 * TypeStory feature-atom whitelist registry (BSL 1.1, v0.1.4 P0-1).
 *
 * Single source of truth for which base/Tylina first-class entries are
 * approved for registration in TypeStory. Approved atoms are registered;
 * everything else is isolated at registration time (never registered), while
 * base source files remain intact (MIT base, no deletion, no build/upgrade break).
 *
 * Four screening criteria (route consensus #4):
 *   ① Typst syntax expressible; ② Word paradigm has a proper slot;
 *   ③ compatible with syntax single source + single file; ④ essential edit baseline.
 */
export type TypeStoryFeatureId =
  | 'document-editing-core'
  | 'typst-compile-preview'
  | 'ribbon-home-controls'
  | 'ribbon-structured-controls'
  | 'ribbon-page-controls'
  | 'typk-single-file-lifecycle'
  | 'backstage-v013-slots'
  | 'appearance-theme'
  | 'single-instance'
  | 'presentation-refinement'
  | 'navigation-pane-outline'
  | 'page-thumbnails'
  | 'standard-keyboard-shortcuts'
  | 'rich-diagnostic-notice'
  | 'clipboard-actions'
  | 'find-replace'
  | 'export-dialog-slot'
  | 'ai-assistant'
  | 'split-source-surface'
  | 'workspace-sidebar'
  | 'slides-mode'
  | 'version-history'
  | 'review-comment-controls'
  | 'selection-agent-menu'
  | 'quick-insert-ai'
  | 'agent-settings'
  | 'template-gallery-onboarding'
  | 'topbar-search-autosave'
  // v0.1.6 步骤 3：Word 面板匹配后新增的纯函数语法原子。
  | 'ribbon-break-controls'
  | 'ribbon-page-numbering'
  | 'ribbon-page-columns'
  | 'ribbon-font-size-step'
  | 'ribbon-paragraph-metrics'
  | 'ribbon-cross-reference-picker'
  | 'ribbon-find-replace-buttons'

export interface FeatureAtom {
  id: TypeStoryFeatureId
  label: string
  source: string
  mountPoints: string[]
  status: 'enabled' | 'isolated'
  rationale: string
  owner: string
  prerequisites: string
  dependencies: string
  removalImpact: string
}

/** 批准注册的功能原子（白名单）。 */
export const TYPESTORY_FEATURE_WHITELIST: readonly TypeStoryFeatureId[] = [
  'document-editing-core',
  'typst-compile-preview',
  'ribbon-home-controls',
  'ribbon-structured-controls',
  'ribbon-page-controls',
  'typk-single-file-lifecycle',
  'backstage-v013-slots',
  'appearance-theme',
  'single-instance',
  'presentation-refinement',
  // v0.1.5 阶段一：底座既有能力由「隔离 · 未启用」经白名单批准启用（不新写等价实现）。
  'navigation-pane-outline',
  'page-thumbnails',
  'standard-keyboard-shortcuts',
  'rich-diagnostic-notice',
  // v0.1.5 阶段二：编辑动作层（复制粘贴保格式 / 查找替换 / 导出收口）。
  'clipboard-actions',
  'find-replace',
  'export-dialog-slot',
  // v0.1.6 步骤 3：新增语法原子（全部经既有 validate → applySourceCommandPlan 唯一通路）。
  'ribbon-break-controls',
  'ribbon-page-numbering',
  'ribbon-page-columns',
  'ribbon-font-size-step',
  'ribbon-paragraph-metrics',
  'ribbon-cross-reference-picker',
  'ribbon-find-replace-buttons'
]

const WHITELIST_SET: ReadonlySet<string> = new Set(TYPESTORY_FEATURE_WHITELIST)

export function isFeatureEnabled(id: TypeStoryFeatureId): boolean {
  return WHITELIST_SET.has(id)
}

export function typestoryEnabledFeatures(): readonly TypeStoryFeatureId[] {
  return TYPESTORY_FEATURE_WHITELIST
}

export function typestoryIsolatedFeatures(): readonly TypeStoryFeatureId[] {
  return TYPESTORY_FEATURE_ATOMS.filter((atom) => atom.status === 'isolated').map((atom) => atom.id)
}

export const TYPESTORY_FEATURE_ATOMS: readonly FeatureAtom[] = [
  {
    id: 'document-editing-core', label: '文档点选与语法补丁编辑核心',
    source: 'packages/editor/src/app/app-surface.tsx:95,114; packages/editor/src/editor/source-repository/workspace-source-repository.ts:98',
    mountPoints: ['main', 'document-input-bridge', 'source-repository'],
    status: 'enabled', rationale: '①③④：Typst 语法真源、Word 编辑范式核心位置、基础编辑必需',
    owner: 'v0.1.0', prerequisites: '—', dependencies: 'typst-compile-preview', removalImpact: '移除后无编辑能力'
  },
  {
    id: 'typst-compile-preview', label: '真实编译预览与错误降级',
    source: 'apps/desktop/src/main/index.ts:461; packages/editor/src/app/use-window-editor-effects.ts:26',
    mountPoints: ['main', 'document-surface'],
    status: 'enabled', rationale: '①③：编译结果是唯一视觉真源、无第二排版层',
    owner: 'v0.1.0', prerequisites: '—', dependencies: '—', removalImpact: '无法渲染'
  },
  {
    id: 'ribbon-home-controls', label: '开始选项卡 29 控件',
    source: 'apps/desktop/src/renderer/src/shell/RibbonHomeControls.tsx:166',
    mountPoints: ['main-ribbon:home'],
    status: 'enabled', rationale: '①②③④：纯函数语法变换、Word 开始范式、基础编辑必需',
    owner: 'v0.1.1', prerequisites: '—', dependencies: 'document-editing-core', removalImpact: '失去文本段落按钮'
  },
  {
    id: 'ribbon-structured-controls', label: '结构化元素 12 按钮',
    source: 'apps/desktop/src/renderer/src/shell/RibbonStructuredControls.tsx:100',
    mountPoints: ['main-ribbon:insert', 'main-ribbon:references'],
    status: 'enabled', rationale: '①②④：Typst 结构化语法可表达，Word 插入/引用位置',
    owner: 'v0.1.2', prerequisites: '—', dependencies: 'document-editing-core', removalImpact: '失去表格/插图/题注/公式/引用等'
  },
  {
    id: 'ribbon-page-controls', label: '页面级 5 控件',
    source: 'apps/desktop/src/renderer/src/shell/RibbonPageControls.tsx:22',
    mountPoints: ['main-ribbon:layout'],
    status: 'enabled', rationale: '①②④：#set page/document + #include 纯语法，Word 布局范式',
    owner: 'v0.1.3', prerequisites: '—', dependencies: 'document-editing-core', removalImpact: '失去页边距/纸张/标题/include'
  },
  {
    id: 'typk-single-file-lifecycle', label: '.typk 单文件全生命周期',
    source: 'apps/desktop/src/main/typestory-package/service.ts:1; apps/desktop/src/main/application/window-lifecycle.ts:6',
    mountPoints: ['main', 'ipc', 'backstage:save-as', 'file-association'],
    status: 'enabled', rationale: '③：产品硬红线，单文件原子写回',
    owner: 'v0.1.3', prerequisites: '—', dependencies: 'document-editing-core', removalImpact: '退回目录工作区，破红线'
  },
  {
    id: 'backstage-v013-slots', label: 'Backstage v0.1.3 归属位置',
    source: 'apps/desktop/src/renderer/src/shell/BackstageControls.tsx:1',
    mountPoints: ['backstage:info', 'backstage:save-as', 'backstage:change-type'],
    status: 'enabled', rationale: '②③：单文件文档生命周期归 Backstage，无假按钮',
    owner: 'v0.1.3', prerequisites: 'typk-single-file-lifecycle', dependencies: 'typk-single-file-lifecycle', removalImpact: '用户无法打开/保存单文件'
  },
  {
    id: 'appearance-theme', label: '三皮肤三模式外观',
    source: 'apps/desktop/src/renderer/src/theme/appearance.ts:30',
    mountPoints: ['main-ribbon:appearance', 'first-frame'],
    status: 'enabled', rationale: '③：两层 token + 单一首帧解析层',
    owner: 'v0.1.2', prerequisites: '—', dependencies: '—', removalImpact: '主题不可用'
  },
  {
    id: 'single-instance', label: '单实例与文件转发',
    source: 'apps/desktop/src/main/application/window-lifecycle.ts:13',
    mountPoints: ['main', 'open-file', 'second-instance'],
    status: 'enabled', rationale: '③：.typk 双击转发单窗口',
    owner: 'v0.1.0', prerequisites: '—', dependencies: 'typk-single-file-lifecycle', removalImpact: '多窗口冲突'
  },
  {
    id: 'presentation-refinement', label: '下拉/浮层呈现层精修',
    source: 'apps/desktop/src/renderer/src/shell/shell.css:1',
    mountPoints: ['main-ribbon', 'backstage'],
    status: 'enabled', rationale: '③：只改呈现 token，不改排版与命令通路',
    owner: 'v0.1.4', prerequisites: '—', dependencies: 'appearance-theme', removalImpact: '呈现回退到调试态'
  },
  {
    id: 'navigation-pane-outline', label: '导航窗格 · 大纲（视图 → 显示 → 导航窗格）',
    source: 'packages/editor/src/workspace/sidebar-tools.tsx:1; packages/editor/src/app/app-surface.tsx:1; apps/desktop/src/renderer/src/shell/RibbonViewControls.tsx:1',
    mountPoints: ['main-ribbon:view', 'app-surface:ts-nav-pane', 'ribbon:viewCommands', 'workspace:outlineViewPreference'],
    status: 'enabled', rationale: '①②③④：大纲取自底座 session.requestSyncedDocumentSymbols + normalizeDocumentOutline（不新写解析）；Word「视图 → 显示 → 导航窗格」范式；只读呈现不改源码，兼容语法唯一真源与单文件；基础编辑必需',
    owner: 'v0.1.5', prerequisites: '隔离登记 → 白名单批准（本轮完成）', dependencies: 'document-editing-core', removalImpact: '失去导航窗格（大纲），不影响编辑与保存'
  },
  {
    id: 'page-thumbnails', label: '导航窗格 · 页面缩略图（同位置切换）',
    source: 'packages/editor/src/workspace/sidebar-tools.tsx:1; packages/editor/src/document/slides-sidebar.tsx:1; packages/editor/src/workspace/outline-view-preference.ts:1',
    mountPoints: ['main-ribbon:view', 'app-surface:ts-nav-pane', 'workspace:slidesWorkspace'],
    status: 'enabled', rationale: '①②③：缩略图复用底座 SlidesSidebar + slidesWorkspace（不新写缩略图实现）；Word 导航窗格同位置大纲 / 缩略图切换；只读预览不改源码、不破单文件',
    owner: 'v0.1.5', prerequisites: '隔离登记 → 白名单批准（本轮完成）', dependencies: 'navigation-pane-outline', removalImpact: '缩略图视图不可用，大纲不受影响'
  },
  {
    id: 'standard-keyboard-shortcuts', label: '标准键盘快捷键（全局命令绑定，不新增按钮）',
    source: 'packages/editor/src/app/use-standard-shortcuts.ts:1; packages/editor/src/document/keyboard-shortcuts.ts:1; packages/editor/src/document/keyboard-controller.ts:1',
    mountPoints: ['editor:window-keydown', 'shortcut:ctrl+s', 'shortcut:ctrl+f', 'shortcut:ctrl+b/ctrl+i/ctrl+u', 'shortcut:ctrl+z/ctrl+y'],
    status: 'enabled', rationale: '①②③④：复用既有 .typk 保存、查找面板、TypeStoryRibbonCommand 与 editorCommands；Word 标准键位；不新建命令通路；基础编辑必需',
    owner: 'v0.1.5', prerequisites: '隔离登记 → 白名单批准（本轮完成）', dependencies: 'document-editing-core', removalImpact: '快捷键失效，Ribbon 按钮仍可用'
  },
  {
    id: 'rich-diagnostic-notice', label: '富错误诊断（中文位置 + 类别 + 解释 + 建议）',
    source: 'packages/editor/src/app/compile-diagnostic.ts:1; packages/editor/src/app/editor-availability-notices.tsx:1',
    mountPoints: ['app-surface:compile-notice', 'editor:compile-status'],
    status: 'enabled', rationale: '①③④：只把编译错误文本翻译成可读中文（纯函数），保留上一帧与可继续输入；不改编译通路、不引入第二模型',
    owner: 'v0.1.5', prerequisites: '隔离登记 → 白名单批准（本轮完成）', dependencies: 'typst-compile-preview', removalImpact: '退回原始英文错误串'
  },
  {
    id: 'clipboard-actions', label: '剪贴板按钮（粘贴 / 剪切 / 复制，保格式）',
    source: 'packages/editor/src/clipboard/controller.ts:1; apps/desktop/src/renderer/src/shell/RibbonHomeControls.tsx:51',
    mountPoints: ['main-ribbon:clipboard', 'editor:system-clipboard', 'ipc:content-import-read-clipboard'],
    status: 'enabled', rationale: '①②③④：复用底座剪贴板控制器与自有 MIME Typst 源通路（不建第二剪贴板模型）；Word 剪贴板组范式；外部纯文本粘贴降级为转义文本；基础编辑必需',
    owner: 'v0.1.5', prerequisites: '底座剪贴板控制器（既有）', dependencies: 'document-editing-core', removalImpact: '退回仅 Ctrl+X/C/V 原生事件通路'
  },
  {
    id: 'find-replace', label: '查找替换面板（替换落语法补丁）',
    source: 'packages/editor/src/document/find/use-document-find.ts:1; packages/editor/src/document/find/ui.tsx:1; packages/editor/src/App.tsx:applyDocumentFindReplace',
    mountPoints: ['document-pane:find-panel', 'preview-pane:find-panel', 'shortcut:ctrl+f', 'shortcut:ctrl+h'],
    status: 'enabled', rationale: '①②③④：复用底座 useDocumentFind 与唯一 SourceCommandPlan 通路（validate → apply，含陈旧偏移防护）；Word「查找和替换」面板范式，不把源码面板当界面；正则 / 全字匹配按判据④归不能实现清单；基础编辑必需',
    owner: 'v0.1.5', prerequisites: '底座查找面板（既有）', dependencies: 'document-editing-core', removalImpact: '退回仅查找（底座），替换不可用'
  },
  {
    id: 'export-dialog-slot', label: '导出对话框槽位（Backstage 导出点亮 + 覆盖保护）',
    source: 'apps/desktop/src/renderer/src/shell/ShellSkeleton.tsx:1; packages/editor/src/export/tool-ui.tsx:1; apps/desktop/src/main/export/service.ts:resolveNonClobberPath',
    mountPoints: ['backstage:export:create-pdf-xps', 'editor:export-tool-modal', 'main:export-service'],
    status: 'enabled', rationale: '①②③④：复用既有导出对话框与执行通路（不改内核、不新增格式）；Word「创建 PDF/XPS」范式，Backstage 随之关闭；快速导出自动序号不静默覆盖；草稿映射不污染原 .typk',
    owner: 'v0.1.5', prerequisites: '导出服务（既有）', dependencies: 'typst-compile-preview', removalImpact: '导出槽位退回占位，底层导出通路保留'
  },
  {
    id: 'ai-assistant', label: 'AI 对话侧栏 / 魔法星入口',
    source: 'packages/editor/src/workspace-agent/runtime.tsx:1; packages/editor/src/app/chrome.tsx:229',
    mountPoints: ['chrome:agentButton', 'getting-started:onAgent', 'interaction-shell:agentApi', 'settings:agent', 'quick-insert:ai', 'command:menu.agent', 'route:workspace-agent'],
    status: 'isolated', rationale: '①③：无 Typst 语法模型、需外部服务与密钥，冲突单文件与真源；资料资产只登记',
    owner: 'v0.2.0 特色线 / 方案待确认', prerequisites: '单文件真源与权限边界确认、无外部密钥请求', dependencies: 'workspaceAgent preload', removalImpact: '零影响（未经批准注册）'
  },
  {
    id: 'split-source-surface', label: '双栏 / 源码默认入口',
    source: 'packages/editor/src/app/App.tsx:591; packages/editor/src/app/chrome.tsx:263; packages/editor/src/app/app-surface.tsx:152',
    mountPoints: ['chrome:modeButton', 'app-surface:ConnectedSourcePane', 'editor-state:mode', 'command:mode.switch', 'settings:source'],
    status: 'isolated', rationale: '③⑨：普通用户默认路径不接触源码；源码入口保留为「高级/需要时」不注册常驻入口',
    owner: 'v0.1.5 收口复核', prerequisites: '显式高级入口与源码真源边界确认', dependencies: 'ConnectedSourcePane', removalImpact: '零影响（高级用户仍可用底座快捷键）'
  },
  {
    id: 'workspace-sidebar', label: '工作区目录侧栏',
    source: 'packages/editor/src/app/chrome.tsx:274; packages/editor/src/app/app-surface.tsx:105,112',
    mountPoints: ['chrome:workspaceSidebarTopToggle', 'app-surface:WorkspaceSidebar', 'getting-started:onWorkspace'],
    status: 'isolated', rationale: '③⑧：目录型工作区泄漏会破坏 .typk 单文件红线',
    owner: '永久排除（用户可见层）', prerequisites: '不恢复（内部临时目录仅编译器可见）', dependencies: 'workspace persistence', removalImpact: '零影响（v0.1.2 已移除）'
  },
  {
    id: 'slides-mode', label: '演示 / 幻灯片模式',
    source: 'packages/editor/src/app/chrome.tsx:241',
    mountPoints: ['chrome:slidesModeButton', 'command:slides.mode', 'route:slides'],
    status: 'isolated', rationale: '②④：Word 交互范式无此常驻位；非基础编辑必需，归演示互通特色线',
    owner: 'v0.2.0 特色线', prerequisites: '演示互通方案确认', dependencies: 'slidesWorkspace', removalImpact: '零影响'
  },
  {
    id: 'version-history', label: '版本历史记录按钮',
    source: 'packages/editor/src/app/chrome.tsx:252',
    mountPoints: ['chrome:historyButton', 'backstage:info:version-history', 'command:history.open'],
    status: 'isolated', rationale: '②④：非基础编辑必需；单文件历史需另设方案，Backstage 位置仅占位',
    owner: 'v0.2.x 特色线', prerequisites: '单文件历史方案确认', dependencies: 'workspaceHistoryService', removalImpact: '零影响'
  },
  {
    id: 'review-comment-controls', label: '审阅批注/修订浮层控件',
    source: 'packages/editor/src/document/selection-toolbar.tsx:186; packages/editor/src/app/chrome.tsx:205',
    mountPoints: ['selection-toolbar:agent', 'backstage:info:protect-document', 'command:review'],
    status: 'isolated', rationale: '①④：Typst 无原生修订标记；审阅重做归 v0.1.9，state 只存锚点与补丁提案',
    owner: 'v0.1.9', prerequisites: '审阅 sidecar 方案与权限确认', dependencies: 'documentIntelligence', removalImpact: '零影响'
  },
  {
    id: 'selection-agent-menu', label: '选区 AI 魔法星菜单',
    source: 'packages/editor/src/document/selection-agent-menu.tsx:39',
    mountPoints: ['selection-toolbar:documentSelectionAgentControl', 'shortcut:agent'],
    status: 'isolated', rationale: '①③：外部助手依赖，同 ai-assistant',
    owner: 'v0.2.0 特色线', prerequisites: '同 ai-assistant', dependencies: 'workspaceAgent', removalImpact: '零影响'
  },
  {
    id: 'quick-insert-ai', label: '快速插入 AI 入口',
    source: 'packages/editor/src/quick-insert/runtime.tsx:123',
    mountPoints: ['quick-insert:runtime', 'shortcut:quickInsert'],
    status: 'isolated', rationale: '①③：AI 入口未批准；仅保留非 AI 的纯 Typst 语法插入（已由 Ribbon 承担）',
    owner: 'v0.2.0 特色线', prerequisites: '同 ai-assistant', dependencies: 'workspaceAgent', removalImpact: '零影响'
  },
  {
    id: 'agent-settings', label: '外部 Agent 连接设置',
    source: 'packages/editor/src/settings/agent-settings.tsx:30',
    mountPoints: ['settings:agent', 'onManageAgentConnections'],
    status: 'isolated', rationale: '③⑦：不接外部密钥/网络请求/SDK',
    owner: 'v0.2.0 特色线', prerequisites: '权限模型确认', dependencies: 'workspaceAgent', removalImpact: '零影响'
  },
  {
    id: 'template-gallery-onboarding', label: '首启「浏览模板库」按钮',
    source: 'packages/editor/src/app/getting-started.tsx:44; packages/editor/src/app/app-surface.tsx:289',
    mountPoints: ['getting-started:onTemplates', 'command:templates.browse'],
    status: 'isolated', rationale: '②④：模板库非基础编辑必需，云端模板冲突单文件；模板生态归特色线',
    owner: 'v0.2.0 特色线', prerequisites: '本地模板包方案确认', dependencies: 'templateGallery', removalImpact: '零影响'
  },
  {
    id: 'topbar-search-autosave', label: '顶栏搜索与自动保存指示',
    source: 'packages/editor/src/app/chrome.tsx:165',
    mountPoints: ['chrome:titlebar', 'topbar:search'],
    status: 'isolated', rationale: '②③：Word 顶栏搜索不属 Ribbon 范式；保存由 .typk 原子写回承担',
    owner: 'v0.1.10 办公收尾层', prerequisites: '收尾层方案确认', dependencies: '—', removalImpact: '零影响'
  },
  {
    id: 'ribbon-break-controls', label: '分页 / 空白页 / 分隔符（#pagebreak / #colbreak）',
    source: 'packages/editor-host/src/typestory-ribbon-syntax-v016.ts:1; packages/editor/src/editor/insert-menu.ts:page-break',
    mountPoints: ['main-ribbon:insert:页面', 'main-ribbon:layout:页面设置'],
    status: 'enabled', rationale: '①②③④：Typst 分页/分栏语法可表达；分页符复用底座 createInsertMenuEdit 原子，不写第二套',
    owner: 'v0.1.6', prerequisites: '—', dependencies: 'document-editing-core', removalImpact: '失去分页/空白页/分隔符按钮'
  },
  {
    id: 'ribbon-page-numbering', label: '页码（#set page(numbering:)）',
    source: 'packages/editor-host/src/typestory-ribbon-syntax-v016.ts:1',
    mountPoints: ['main-ribbon:insert:页眉和页脚'],
    status: 'enabled', rationale: '①②③④：前导区 #set page 纯语法补丁，页码由真实编译渲染',
    owner: 'v0.1.6', prerequisites: '—', dependencies: 'ribbon-page-controls', removalImpact: '失去页码按钮'
  },
  {
    id: 'ribbon-page-columns', label: '分栏（#set page(columns:)）',
    source: 'packages/editor-host/src/typestory-ribbon-syntax-v016.ts:1',
    mountPoints: ['main-ribbon:layout:页面设置'],
    status: 'enabled', rationale: '①②③④：对应 README「多栏文本」；前导区 #set page 纯语法补丁',
    owner: 'v0.1.6', prerequisites: '—', dependencies: 'ribbon-page-controls', removalImpact: '失去分栏按钮'
  },
  {
    id: 'ribbon-font-size-step', label: '增大 / 减小字号（#text(size:) 步进）',
    source: 'packages/editor-host/src/typestory-ribbon-syntax-v016.ts:1',
    mountPoints: ['main-ribbon:home:字体'],
    status: 'enabled', rationale: '①②③④：与既有 setFontSize 同一 wrapWithFunction 形状；需选区，边界只提示不写补丁',
    owner: 'v0.1.6', prerequisites: '—', dependencies: 'ribbon-home-controls', removalImpact: '失去字号步进按钮'
  },
  {
    id: 'ribbon-paragraph-metrics', label: '段落左/右缩进与段前/段后（#block(inset/above/below)）',
    source: 'packages/editor-host/src/typestory-ribbon-syntax-v016.ts:1',
    mountPoints: ['main-ribbon:layout:段落'],
    status: 'enabled', rationale: '①②③④：Typst 段落级度量用 #block 包裹表达；已在 block 内时合并参数而非嵌套',
    owner: 'v0.1.6', prerequisites: '—', dependencies: 'ribbon-page-controls', removalImpact: '失去段落度量字段'
  },
  {
    id: 'ribbon-cross-reference-picker', label: '交叉引用目标选择（@label）',
    source: 'packages/editor-host/src/typestory-ribbon-syntax-v016.ts:1',
    mountPoints: ['main-ribbon:insert:链接'],
    status: 'enabled', rationale: '①②③④：目标列表从当前源码 <label> 反查，不建第二份文档模型；无标签时禁用并说明原因',
    owner: 'v0.1.6', prerequisites: '—', dependencies: 'ribbon-structured-controls', removalImpact: '失去交叉引用下拉'
  },
  {
    id: 'ribbon-find-replace-buttons', label: '查找 / 替换按钮（打开底座既有面板）',
    source: 'packages/editor/src/App.tsx:documentFind; packages/editor/src/document/find/use-document-find.ts:1',
    mountPoints: ['main-ribbon:home:编辑', 'shortcut:ctrl+f', 'shortcut:ctrl+h'],
    status: 'enabled', rationale: '①②③④：只打开底座既有面板，不新写查找实现；替换经唯一 SourceCommandPlan 通路落补丁',
    owner: 'v0.1.6', prerequisites: '—', dependencies: 'find-replace', removalImpact: '查找/替换退回仅快捷键'
  }
]

export function assertFeatureRegistryConsistency(): {
  ok: boolean
  enabled: number
  isolated: number
  violations: string[]
} {
  const violations: string[] = []
  for (const id of TYPESTORY_FEATURE_WHITELIST) {
    if (!TYPESTORY_FEATURE_ATOMS.some((atom) => atom.id === id && atom.status === 'enabled')) {
      violations.push(`whitelist id not enabled in catalog: ${id}`)
    }
  }
  for (const atom of TYPESTORY_FEATURE_ATOMS) {
    if (isFeatureEnabled(atom.id) !== (atom.status === 'enabled')) {
      violations.push(`registry/catalog status mismatch: ${atom.id}`)
    }
  }
  return {
    ok: violations.length === 0,
    enabled: TYPESTORY_FEATURE_WHITELIST.length,
    isolated: typestoryIsolatedFeatures().length,
    violations
  }
}
