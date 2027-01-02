/**
 * Word 面板规格单一源（BSL 1.1，v0.1.6 步骤 2 建立，步骤 3 补齐匹配与点亮判定）。
 * 外壳只渲染未点亮占位；已接通 / 已点亮控件由各自实现提供，步骤 3 逐条给出原子与命令证据。
 */
import {
  TYPESTORY_AST_COMMANDS,
  TYPESTORY_PAGE_COMMANDS,
  TYPESTORY_STRUCTURED_COMMANDS,
  TYPESTORY_SYNTAX_COMMANDS,
  TYPESTORY_V016_COMMANDS
} from '@tylina/editor-host/typestory-ribbon'

export type WordControlKind = 'large' | 'small' | 'dropdown' | 'field'
/** 种子里的原始状态；最终状态由 withWordLighting 按步骤 3 判定覆盖。 */
export type WordSeedStatus = '待点亮' | '占位' | '不采用'
export type WordControlStatus = '已点亮' | '已接通' | '占位' | '不采用'
export type WordImplementation = 'existing' | 'v016'

export interface WordSource {
  title: string
  url: string
}

export interface WordPanelControl {
  id: string
  tab: string
  group: string
  label: string
  kind: WordControlKind
  basic: boolean
  status: WordControlStatus
  sourceKey: string
  interaction: string
  implementation?: WordImplementation
  /** 对应原子 ID；未匹配写 `—`（不得留空）。 */
  atomId: string
  /** 步骤 3 判定：lit = 按钮/对话框 → 语法补丁 → 渲染 → 反查 → 回显 → 可撤销；wired = 可用但不产生语法补丁。 */
  wiring?: 'lit' | 'wired'
  /** 该控件发出的命令；lit / wired 必填。 */
  command?: string
}

/** 种子条目：状态在 withWordLighting 里按步骤 3 判定覆盖。 */
export type WordPanelSeed = Omit<WordPanelControl, 'status'> & { status: WordSeedStatus }

export interface WordPanelTab {
  id: string
  label: string
  groups: string[]
}

export const WORD_SOURCES = {
  file: { title: 'Use the File tab to start Backstage', url: 'https://support.microsoft.com/en-us/office/use-the-file-tab-to-start-backstage-04610088-406c-43d0-98a0-c1999ab4ef53' },
  info: { title: '信息选项卡', url: 'https://support.microsoft.com/zh-cn/office/-信息-选项卡-ad7ee2ae-300f-40f2-88d5-449cb1e5d3f0' },
  save: { title: 'Save, back up, and recover a file in Microsoft Office', url: 'https://support.microsoft.com/zh-cn/office/collab-files/save-back-up-and-recover-a-file-in-microsoft-office' },
  export: { title: 'Save or convert to PDF or XPS in Office desktop apps', url: 'https://support.microsoft.com/en-us/office/collab-files/save-or-convert-to-pdf-or-xps-in-office-desktop-apps' },
  options: { title: 'Customize the Ribbon in Word', url: 'https://support.microsoft.com/zh-hk/word/customize-the-ribbon-in-word' },
  clipboard: { title: 'Control the formatting when you paste text', url: 'https://support.microsoft.com/zh-cn/word/control-the-formatting-when-you-paste-text' },
  shortcuts: { title: 'Keyboard shortcuts in Word', url: 'https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2' },
  paragraph: { title: 'Adjust indents and spacing in Word', url: 'https://support.microsoft.com/zh-cn/word/adjust-indents-and-spacing-in-word' },
  styles: { title: 'Add and remove styles from the Quick Styles gallery', url: 'https://support.microsoft.com/en-us/word/add-and-remove-styles-from-the-quick-styles-gallery' },
  find: { title: 'Find and replace text in Word', url: 'https://support.microsoft.com/en-us/word/training/find-and-replace-text-in-word' },
  pages: { title: 'Insert a blank page in Word', url: 'https://support.microsoft.com/en-US/word/insert-a-blank-page-in-word' },
  table: { title: 'Insert a table', url: 'https://support.microsoft.com/en-us/word/training/insert-a-table' },
  illustrations: { title: 'Make or find pictures to insert in Office documents', url: 'https://support.microsoft.com/en-us/office/make-or-find-pictures-to-insert-in-office-documents-4904e22f-9f1e-4f73-a9b7-a4a4eb3cb34c' },
  link: { title: '创建或编辑超链接', url: 'https://support.microsoft.com/zh-cn/office/创建或编辑超链接-5d8c0804-f998-4143-86b1-1199735e07bf' },
  header: { title: '插入页码', url: 'https://support.microsoft.com/zh-cn/office/插入页码-9f366518-0500-4b45-903d-987d3827c007' },
  text: { title: 'Add, copy, or remove a text box in Word', url: 'https://support.microsoft.com/zh-tw/word/add-copy-or-remove-a-text-box-in-word' },
  symbol: { title: 'Insert a symbol in Word', url: 'https://support.office.com/article/2a061ae9-5a6c-4407-b618-8dc3c9fd4f44' },
  layout: { title: 'Change page orientation to landscape or portrait', url: 'https://support.microsoft.com/en-us/word/training/change-page-orientation-to-landscape-or-portrait' },
  toc: { title: 'Insert a table of contents', url: 'https://support.office.com/en-us/article/insert-a-table-of-contents-882e8564-0edb-435e-84b5-1d8552ccf0c0' },
  footnote: { title: 'Add footnotes and endnotes', url: 'https://support.microsoft.com/en-us/word/add-footnotes-and-endnotes' },
  citation: { title: '在 Word 文档中添加引文', url: 'https://support.microsoft.com/zh-cn/office/在-word-文档中添加引文-ab9322bb-a8d3-47f4-80c8-63c06779f127' },
  caption: { title: 'Add, format, or delete captions in Word', url: 'https://support.microsoft.com/en-us/word/add-format-or-delete-captions-in-word' },
  index: { title: 'Create and update an index in Word', url: 'https://support.microsoft.com/en-us/office/cc502c71-a605-41fd-9a02-cda9d14bf073' },
  proofing: { title: 'Check grammar, spelling, and more in Word', url: 'https://support.microsoft.com/en-us/word/training/check-grammar-spelling-and-more-in-word' },
  comments: { title: 'Using modern comments in Word', url: 'https://support.microsoft.com/zh-cn/word/using-modern-comments-in-word' },
  tracking: { title: 'Track changes in Word', url: 'https://support.microsoft.com/en-us/word/training/track-changes-in-word' },
  compare: { title: 'Compare document differences using the legal blackline option', url: 'https://support.microsoft.com/en-us/word/compare-document-differences-using-the-legal-blackline-option' },
  protect: { title: 'Make a document read-only in Word', url: 'https://support.microsoft.com/zh-tw/office/将文档设为只读-5c25909c-46d9-4eb0-9d1f-d072a560e340' },
  view: { title: 'Use the Navigation pane in Word', url: 'https://support.microsoft.com/zh-cn/word/use-the-navigation-pane-in-word' },
  ruler: { title: 'Show the ruler', url: 'https://support.microsoft.com/zh-cn/word/training/show-the-ruler' },
  zoom: { title: 'Zoom in or out of a document', url: 'https://support.microsoft.com/zh-cn/excel/zoom-in-or-out-of-a-document-presentation-or-worksheet' }
} as const satisfies Record<string, WordSource>

export const WORD_PANEL_TABS: WordPanelTab[] = [
  { id: 'home', label: '开始', groups: ['剪贴板', '字体', '段落', '样式', '编辑'] },
  { id: 'insert', label: '插入', groups: ['页面', '表格', '插图', '链接', '批注', '页眉和页脚', '文本', '符号'] },
  { id: 'layout', label: '布局', groups: ['页面设置', '段落', '排列'] },
  { id: 'references', label: '引用', groups: ['目录', '脚注', '引文与书目', '题注', '索引', '引文目录'] },
  { id: 'review', label: '审阅', groups: ['校对', '语言', '辅助功能', '批注', '标记', '修订', '比较', '保护'] },
  { id: 'view', label: '视图', groups: ['视图', '沉浸式', '页面移动', '显示', '缩放', '窗口'] }
]

type Seed = [string, string, WordControlKind, boolean, WordSeedStatus, keyof typeof WORD_SOURCES, string, WordImplementation?]
function controls(tab: string, group: string, seeds: Seed[]): WordPanelSeed[] {
  return seeds.map(([id, label, kind, basic, status, sourceKey, interaction, implementation]) => ({
    id, tab, group, label, kind, basic, status, sourceKey, interaction, implementation,
    atomId: '—'
  }))
}

const existing = (
  id: string, label: string, sourceKey: keyof typeof WORD_SOURCES, interaction: string,
  kind: WordControlKind = 'small'
): Seed => [id, label, kind, true, '待点亮', sourceKey, interaction, 'existing']

/** v0.1.6 步骤 3 新接通 / 新点亮的控件（真实实现见 Ribbon*Controls）。 */
const v016 = (
  id: string, label: string, sourceKey: keyof typeof WORD_SOURCES, interaction: string,
  kind: WordControlKind = 'small'
): Seed => [id, label, kind, true, '待点亮', sourceKey, interaction, 'v016']

const WORD_PANEL_SEEDS: WordPanelSeed[] = [
  ...controls('home', '剪贴板', [
    existing('paste', '粘贴', 'clipboard', '点击粘贴剪贴板内容；Word 默认保留源格式并显示粘贴选项。', 'large'),
    existing('cut', '剪切', 'clipboard', 'Ctrl+X 剪切选区并写入剪贴板。'),
    existing('copy', '复制', 'clipboard', 'Ctrl+C 复制选区并写入剪贴板。'),
    existing('undo', '撤销', 'shortcuts', 'Ctrl+Z 逐步撤销；保存后仍可撤销。'),
    existing('redo', '重做', 'shortcuts', 'Ctrl+Y / F4 重做；仅在撤销后可用。'),
    existing('select-all', '全选', 'shortcuts', 'Ctrl+A 选择当前文档内容。'),
    ['format-painter', '格式刷', 'small', false, '占位', 'clipboard', '复制格式并应用到后续选区；本轮未接。']
  ]),
  ...controls('home', '字体', [
    existing('font-family', '字体', 'shortcuts', '输入即过滤，选择后写入字体语法补丁；搜索与选择为同一 Combobox。', 'dropdown'),
    existing('font-size', '字号', 'shortcuts', '下拉选择字号；Ctrl+] / Ctrl+[ 可逐点调整。', 'dropdown'),
    existing('font-weight', '字重', 'shortcuts', '下拉选择字重并回显当前值。', 'dropdown'),
    existing('bold', '加粗', 'shortcuts', 'Ctrl+B 切换加粗并回显按钮态。'),
    existing('italic', '斜体', 'shortcuts', 'Ctrl+I 切换斜体并回显按钮态。'),
    existing('underline', '下划线', 'shortcuts', 'Ctrl+U 切换下划线并回显按钮态。'),
    existing('strike', '删除线', 'shortcuts', '切换删除线并回显按钮态。'),
    existing('highlight', '高亮', 'shortcuts', '选择文本高亮颜色并回显当前状态。'),
    existing('raw', '行内代码', 'shortcuts', '切换行内代码语法。'),
    existing('superscript', '上标', 'shortcuts', '切换上标并回显按钮态。'),
    existing('subscript', '下标', 'shortcuts', '切换下标并回显按钮态。'),
    existing('text-color', '字体颜色', 'shortcuts', '打开唯一取色器；选择后写入颜色补丁。'),
    v016('font-grow', '增大字号', 'shortcuts', '逐点增大所选文字字号（需选区）；到达 36pt 上限时提示且不写补丁。'),
    v016('font-shrink', '减小字号', 'shortcuts', '逐点减小所选文字字号（需选区）；到达 10pt 下限时提示且不写补丁。'),
    ['change-case', '更改大小写', 'dropdown', false, '占位', 'shortcuts', 'Shift+F3 循环大小写；本轮未接。'],
    ['clear-formatting', '清除格式', 'small', true, '占位', 'shortcuts', 'Ctrl+Space 清除手动字符格式；本轮未接。']
  ]),
  ...controls('home', '段落', [
    existing('bullet-list', '项目符号', 'paragraph', '切换项目符号列表并回显。'),
    existing('numbered-list', '编号', 'paragraph', '切换编号列表并回显。'),
    existing('indent-decrease', '减少缩进', 'paragraph', '减少列表层级或段落缩进。'),
    existing('indent-increase', '增加缩进', 'paragraph', '增加列表层级或段落缩进。'),
    existing('align-left', '左对齐', 'paragraph', 'Ctrl+L 左对齐并回显。'),
    existing('align-center', '居中', 'paragraph', 'Ctrl+E 居中并回显。'),
    existing('align-right', '右对齐', 'paragraph', 'Ctrl+R 右对齐并回显。'),
    existing('align-justify', '两端对齐', 'paragraph', 'Ctrl+J 两端对齐并回显。'),
    existing('line-spacing', '行距', 'paragraph', '选择行距；Word 的更多选项打开段落对话框。', 'dropdown'),
    existing('paragraph-spacing', '段距', 'paragraph', '选择段前 / 段后间距并回显。', 'dropdown'),
    ['multilevel-list', '多级列表', 'dropdown', false, '占位', 'paragraph', '选择多级列表样式；本轮未接。'],
    ['sort', '排序', 'small', false, '占位', 'paragraph', '打开排序对话框；本轮未接。'],
    ['show-marks', '显示/隐藏编辑标记', 'small', false, '占位', 'paragraph', 'Ctrl+Shift+8 显示段落等编辑标记；本轮未接。'],
    ['shading', '底纹', 'dropdown', false, '占位', 'paragraph', '选择段落底纹；本轮未接。'],
    ['borders', '边框', 'dropdown', false, '占位', 'paragraph', '选择段落边框；本轮未接。']
  ]),
  ...controls('home', '样式', [
    existing('style', '样式', 'styles', '选择样式应用到当前段落；悬停可预览。', 'dropdown'),
    existing('heading-1', '标题 1', 'styles', 'Ctrl+Alt+1 应用标题 1 并回显。'),
    existing('heading-2', '标题 2', 'styles', 'Ctrl+Alt+2 应用标题 2 并回显。'),
    existing('heading-3', '标题 3', 'styles', 'Ctrl+Alt+3 应用标题 3 并回显。')
  ]),
  ...controls('home', '编辑', [
    v016('find', '查找', 'find', 'Ctrl+F 打开底座查找面板并高亮全部匹配；只呈现，不产生语法补丁。', 'large'),
    v016('replace', '替换', 'find', 'Ctrl+H 打开底座替换面板；替换经唯一 SourceCommandPlan 通路落语法补丁。', 'large'),
    ['go-to', '转到', 'large', false, '占位', 'find', '按页码或对象定位；本轮未接。']
  ]),
  ...controls('insert', '页面', [
    ['cover-page', '封面', 'large', false, '占位', 'pages', '从库中选择封面；再次插入会替换当前封面。'],
    v016('blank-page', '空白页', 'pages', '插入完整空白页（两个非 weak 的 #pagebreak() 之间）；与仅把后文推到下一页的分页符不同。', 'large'),
    v016('page-break', '分页', 'pages', 'Ctrl+Enter 插入手动分页符；复用底座 createInsertMenuEdit 的 page-break 原子。', 'large')
  ]),
  ...controls('insert', '表格', [
    existing('insert-table', '表格', 'table', '从网格选择行列，或打开插入表格对话框。', 'large'),
    existing('edit-table', '编辑表格', 'table', '进入表格编辑；Word 显示表设计与表布局上下文选项卡。'),
    existing('table-columns', '列宽', 'table', '调整列轨并回显当前列宽。', 'dropdown')
  ]),
  ...controls('insert', '插图', [
    existing('image-path', '图片路径', 'illustrations', '输入文档内相对图片路径。', 'field'),
    existing('image-width', '插入宽度', 'illustrations', '选择插入图片宽度。', 'dropdown'),
    existing('insert-image', '图片', 'illustrations', '选择图片并插入；后续可用图片格式工具编辑。', 'large'),
    existing('image-width-set', '图片大小', 'illustrations', '改写当前图片宽度并回显。', 'dropdown'),
    ['shapes', '形状', 'large', false, '占位', 'illustrations', '从形状库选择后插入；本轮未接。'],
    ['icons', '图标', 'large', false, '占位', 'illustrations', '选择图标后插入；本轮未接。'],
    ['models-3d', '3D 模型', 'large', false, '不采用', 'illustrations', 'Typst 无等价 3D 对象。'],
    ['smartart', 'SmartArt', 'large', false, '不采用', 'illustrations', 'Typst 无等价 SmartArt 对象。'],
    ['chart', '图表', 'large', false, '占位', 'illustrations', '选择图表类型后插入；本轮未接。'],
    ['screenshot', '屏幕截图', 'large', false, '不采用', 'illustrations', '属于外部图像采集，不是 Typst 语法能力。']
  ]),
  ...controls('insert', '链接', [
    existing('insert-link', '链接', 'link', 'Ctrl+K 打开链接；可链接文件、网页或文档位置。', 'large'),
    ['bookmark', '书签', 'large', false, '占位', 'link', '插入书签以链接文档位置；本轮未接。'],
    v016('cross-reference-insert', '交叉引用', 'link', '从当前文档已存在的 <label> 中选择目标后插入 @label；无标签时禁用并说明原因。', 'dropdown')
  ]),
  ...controls('insert', '批注', [
    ['new-comment-insert', '批注', 'large', false, '占位', 'comments', 'Ctrl+Alt+M 新建批注；本轮审阅方案待拍板。']
  ]),
  ...controls('insert', '页眉和页脚', [
    ['header', '页眉', 'large', false, '占位', 'header', '从库选择页眉并进入页眉编辑。'],
    ['footer', '页脚', 'large', false, '占位', 'header', '从库选择页脚并进入页脚编辑。'],
    v016('page-number', '页码', 'header', '选择编号格式写入 #set page(numbering: ...)；none 表示取消页码。', 'dropdown')
  ]),
  ...controls('insert', '文本', [
    ['text-box', '文本框', 'large', false, '占位', 'text', '从库选择或绘制文本框；本轮未接。'],
    ['quick-parts', '文档部件', 'large', false, '占位', 'text', '插入可复用文档部件；本轮未接。'],
    ['wordart', '艺术字', 'large', false, '不采用', 'text', 'Typst 无等价艺术字对象。'],
    ['drop-cap', '首字下沉', 'large', false, '占位', 'text', '设置首字下沉；本轮未接。'],
    ['date-time', '日期和时间', 'large', false, '占位', 'text', '选择日期时间格式插入；本轮未接。'],
    ['object', '对象', 'large', false, '不采用', 'text', '外部 OLE 对象会引入第二模型。']
  ]),
  ...controls('insert', '符号', [
    existing('insert-math-inline', '公式', 'symbol', '插入行内公式；本轮保留基础入口。', 'large'),
    existing('insert-math-block', '块公式', 'symbol', '插入块级公式并回显。'),
    ['symbol', '符号', 'large', true, '占位', 'symbol', '从符号对话框选择字体、子集与字符后插入。'],
    ['number', '编号', 'large', false, '占位', 'symbol', '插入编号；本轮未接。']
  ]),
  ...controls('layout', '页面设置', [
    existing('page-margin', '页边距', 'layout', '从预设选择页边距；更多选项打开页面设置。', 'dropdown'),
    existing('page-layout', '纸张方向/大小', 'layout', '选择纵向、横向或纸张大小并回显。', 'dropdown'),
    existing('doc-title', '文档标题', 'layout', '编辑文档标题并写入语法补丁。', 'field'),
    ['text-direction', '文字方向', 'large', false, '占位', 'layout', '选择文字方向；本轮未接。'],
    v016('columns', '分栏', 'layout', '选择栏数写入 #set page(columns: ...)；当前值从源码反查回显。', 'dropdown'),
    v016('breaks', '分隔符', 'pages', '选择分页符 #pagebreak() 或分栏符 #colbreak()；分节符本轮不接。', 'dropdown'),
    ['line-numbers', '行号', 'large', false, '占位', 'layout', '设置行号范围与间隔；本轮未接。'],
    ['hyphenation', '断字', 'large', false, '占位', 'layout', '设置自动或手动断字；本轮未接。']
  ]),
  ...controls('layout', '段落', [
    v016('indent-left', '左缩进', 'paragraph', '输入长度写入 #block(inset: (left: ...))；当前值从源码反查回显。', 'field'),
    v016('indent-right', '右缩进', 'paragraph', '输入长度写入 #block(inset: (right: ...))；当前值从源码反查回显。', 'field'),
    v016('space-before', '段前', 'paragraph', '输入长度写入 #block(above: ...)；当前值从源码反查回显。', 'field'),
    v016('space-after', '段后', 'paragraph', '输入长度写入 #block(below: ...)；当前值从源码反查回显。', 'field'),
    existing('insert-include', '包含源文件', 'layout', '选择同一 .typk 内源文件插入 include。', 'dropdown'),
    existing('switch-file', '切换文件', 'layout', '切换同一 .typk 内活动文件。', 'dropdown')
  ]),
  ...controls('layout', '排列', [
    ['position', '位置', 'large', false, '占位', 'layout', '选择对象位置；Typst 仅部分可表达。'],
    ['wrap-text', '环绕文字', 'large', false, '占位', 'layout', '选择文字环绕；Typst 无 Word 式环绕解析器。'],
    ['bring-forward', '上移一层', 'small', false, '占位', 'layout', '调整层叠顺序；本轮未接。'],
    ['send-backward', '下移一层', 'small', false, '占位', 'layout', '调整层叠顺序；本轮未接。'],
    ['selection-pane', '选择窗格', 'large', false, '占位', 'layout', '列出并选择对象；本轮未接。'],
    ['align-objects', '对齐', 'dropdown', false, '占位', 'layout', '选择对象对齐方式；本轮未接。'],
    ['group-objects', '组合', 'small', false, '占位', 'layout', '组合对象；本轮未接。'],
    ['rotate', '旋转', 'small', false, '占位', 'layout', '旋转对象；本轮未接。']
  ]),
  ...controls('references', '目录', [
    existing('insert-toc', '目录', 'toc', '从自动目录样式插入；标题变化后更新目录。', 'large'),
    ['add-text', '添加文字', 'large', false, '占位', 'toc', '把当前段落加入目录级别；本轮未接。'],
    ['update-table', '更新目录', 'large', true, '占位', 'toc', '选择仅更新页码或更新整个目录；本轮未接。']
  ]),
  ...controls('references', '脚注', [
    existing('insert-footnote', '插入脚注', 'footnote', 'Ctrl+Alt+F 插入引用标记并输入脚注。', 'large'),
    ['next-footnote', '下一条脚注', 'small', true, '占位', 'footnote', 'Alt+Shift+> 跳到下一条脚注；本轮未接。'],
    ['show-notes', '显示备注', 'small', false, '占位', 'footnote', '打开脚注 / 尾注窗格；本轮未接。']
  ]),
  ...controls('references', '引文与书目', [
    ['insert-citation', '插入引文', 'large', false, '占位', 'citation', '新建来源或占位符后插入引文；待用户拍板。'],
    ['manage-sources', '管理源', 'large', false, '占位', 'citation', '在主列表与当前列表间管理来源；待用户拍板。'],
    ['citation-style', '样式', 'dropdown', false, '占位', 'citation', '选择 APA、MLA 等样式；待用户拍板。'],
    ['bibliography', '书目', 'large', false, '占位', 'citation', '插入书目或作品引用；待用户拍板。']
  ]),
  ...controls('references', '题注', [
    existing('insert-caption', '插入题注', 'caption', '选择标签、位置与编号后插入题注。', 'large'),
    ['table-of-figures', '插入表目录', 'large', false, '占位', 'caption', '从题注生成图表目录；本轮未接。'],
    existing('insert-reference', '交叉引用', 'caption', '选择引用类型与目标后插入。', 'large'),
    existing('insert-label', '标签', 'caption', '插入 Typst 标签供交叉引用使用。')
  ]),
  ...controls('references', '索引', [
    ['mark-entry', '标记索引项', 'large', false, '占位', 'index', 'Alt+Shift+X 标记当前或全部出现位置；待用户拍板。'],
    ['insert-index', '插入索引', 'large', false, '占位', 'index', '选择类型、栏数与格式后插入；待用户拍板。'],
    ['update-index', '更新索引', 'large', false, '占位', 'index', 'F9 更新所选索引；待用户拍板。']
  ]),
  ...controls('references', '引文目录', [
    ['mark-citation', '标记引文', 'large', false, '占位', 'index', 'Alt+Shift+I 标记引文目录项；待用户拍板。'],
    ['insert-authorities', '插入引文目录', 'large', false, '占位', 'index', '插入引文目录；待用户拍板。'],
    ['update-authorities', '更新引文目录', 'large', false, '占位', 'index', '更新引文目录；待用户拍板。']
  ]),
  ...controls('review', '校对', [
    ['editor', '编辑器', 'large', false, '占位', 'proofing', 'F7 打开编辑器并逐项应用或忽略建议；待用户拍板。'],
    ['spelling-grammar', '拼写和语法', 'large', false, '占位', 'proofing', '打开拼写和语法对话框；待用户拍板。'],
    ['thesaurus', '同义词库', 'large', false, '占位', 'proofing', '查看同义词建议；待用户拍板。'],
    ['word-count', '字数统计', 'large', false, '占位', 'proofing', '显示字数、字符与段落统计；待用户拍板。']
  ]),
  ...controls('review', '语言', [
    ['translate', '翻译', 'large', false, '占位', 'proofing', '翻译所选内容或文档；待用户拍板。'],
    ['proofing-language', '语言', 'dropdown', false, '占位', 'proofing', '设置校对语言；待用户拍板。'],
    ['simplified-traditional', '中文简繁转换', 'large', false, '占位', 'proofing', '在简体与繁体间转换；待用户拍板。']
  ]),
  ...controls('review', '辅助功能', [
    ['accessibility-check', '检查辅助功能', 'large', false, '占位', 'proofing', '检查并修复辅助功能问题；待用户拍板。']
  ]),
  ...controls('review', '批注', [
    ['new-comment', '新建批注', 'large', false, '占位', 'comments', 'Ctrl+Alt+M 新建并发布批注；待用户拍板。'],
    ['delete-comment', '删除', 'small', false, '占位', 'comments', '删除当前批注；待用户拍板。'],
    ['previous-comment', '上一条', 'small', false, '占位', 'comments', '定位上一条批注；待用户拍板。'],
    ['next-comment', '下一条', 'small', false, '占位', 'comments', '定位下一条批注；待用户拍板。'],
    ['show-comments', '显示批注', 'dropdown', false, '占位', 'comments', '切换上下文或列表视图；待用户拍板。']
  ]),
  ...controls('review', '标记', [
    ['track-changes', '修订', 'large', false, '占位', 'tracking', 'Ctrl+Shift+E 切换修订并高亮状态；待用户拍板。'],
    ['display-for-review', '显示以供审阅', 'dropdown', false, '占位', 'tracking', '选择简单标记、所有标记、无标记或原始状态；待用户拍板。'],
    ['show-markup', '显示标记', 'dropdown', false, '占位', 'tracking', '选择插入删除、格式与审阅者；待用户拍板。'],
    ['review-pane', '审阅窗格', 'dropdown', false, '占位', 'tracking', '打开垂直或水平审阅窗格；待用户拍板。']
  ]),
  ...controls('review', '修订', [
    ['accept-change', '接受', 'large', false, '占位', 'tracking', '接受当前、全部显示或全部修订；待用户拍板。'],
    ['reject-change', '拒绝', 'large', false, '占位', 'tracking', '拒绝当前、全部显示或全部修订；待用户拍板。'],
    ['previous-change', '上一处', 'small', false, '占位', 'tracking', '定位上一处修订；待用户拍板。'],
    ['next-change', '下一处', 'small', false, '占位', 'tracking', '定位下一处修订；待用户拍板。']
  ]),
  ...controls('review', '比较', [
    ['compare', '比较', 'large', false, '占位', 'compare', '选择原文与修订稿，默认在新文档显示差异；待用户拍板。'],
    ['combine', '合并', 'large', false, '占位', 'compare', '合并多位审阅者的修订；待用户拍板。']
  ]),
  ...controls('review', '保护', [
    ['block-authors', '阻止作者', 'large', false, '占位', 'protect', '限制其他作者编辑；待用户拍板。'],
    ['restrict-editing', '限制编辑', 'large', false, '占位', 'protect', '选择只读、修订或批注并开始强制保护；待用户拍板。']
  ]),
  ...controls('view', '视图', [
    ['read-view', '阅读视图', 'large', false, '占位', 'view', '进入阅读视图；Esc 返回。'],
    ['print-view', '页面视图', 'large', true, '占位', 'view', 'Ctrl+Alt+P 进入页面视图；本轮未接按钮。'],
    ['web-view', 'Web 版式视图', 'large', false, '占位', 'view', '进入 Web 版式视图；本轮未接。'],
    ['outline-view', '大纲', 'large', false, '占位', 'view', '进入大纲视图；本轮未接。'],
    ['draft-view', '草稿', 'large', false, '占位', 'view', '进入草稿视图；本轮未接。']
  ]),
  ...controls('view', '沉浸式', [
    ['focus', '专注', 'large', false, '占位', 'view', '隐藏干扰并聚焦页面；本轮未接。'],
    ['immersive-reader', '沉浸式阅读器', 'large', false, '占位', 'view', '进入沉浸式阅读；本轮未接。']
  ]),
  ...controls('view', '页面移动', [
    ['vertical-pages', '垂直', 'large', false, '占位', 'view', '垂直滚动页面；本轮未接。'],
    ['side-by-side-pages', '翻页', 'large', false, '占位', 'view', '并排翻页；本轮未接。']
  ]),
  ...controls('view', '显示', [
    ['ruler', '标尺', 'small', true, '占位', 'ruler', '显示或隐藏标尺；本轮未接。'],
    ['gridlines', '网格线', 'small', false, '占位', 'view', '显示或隐藏网格线；本轮未接。'],
    existing('toggle-navigation-pane', '导航窗格', 'view', '切换导航窗格并回显。'),
    existing('nav-view-outline', '大纲', 'view', '导航窗格切到大纲并回显。'),
    existing('nav-view-thumbnails', '页面缩略图', 'view', '导航窗格切到页面缩略图并回显。')
  ]),
  ...controls('view', '缩放', [
    ['zoom', '缩放', 'large', true, '占位', 'zoom', '打开缩放对话框；本轮未接。'],
    ['zoom-100', '100%', 'large', true, '占位', 'zoom', '恢复 100% 缩放；本轮未接。'],
    ['one-page', '单页', 'large', false, '占位', 'zoom', '一页显示；本轮未接。'],
    ['multiple-pages', '多页', 'large', false, '占位', 'zoom', '多页显示；本轮未接。'],
    ['page-width', '页宽', 'large', false, '占位', 'zoom', '按页宽显示；本轮未接。']
  ]),
  ...controls('view', '窗口', [
    ['new-window', '新建窗口', 'large', false, '占位', 'view', '为当前文档新建窗口；本轮未接。'],
    ['arrange-all', '全部重排', 'large', false, '占位', 'view', '重排全部窗口；本轮未接。'],
    ['split-window', '拆分', 'large', false, '占位', 'view', 'Ctrl+Alt+S 拆分窗口；待用户拍板。'],
    ['side-by-side', '并排查看', 'large', false, '占位', 'view', '并排查看两个窗口；待用户拍板。'],
    ['sync-scroll', '同步滚动', 'small', false, '占位', 'view', '同步两个窗口滚动；待用户拍板。'],
    ['reset-window', '重设窗口位置', 'small', false, '占位', 'view', '恢复窗口位置；本轮未接。'],
    ['switch-window', '切换窗口', 'dropdown', false, '占位', 'view', '在文档窗口间切换；本轮未接。']
  ])
]

export function wordPanelControls(tab: string, group: string): WordPanelControl[] {
  return WORD_PANEL_CONTROLS.filter((control) => control.tab === tab && control.group === group)
}

/** 只有仍是「占位」的条目才渲染非交互占位；不采用项不渲染。 */
export function wordPanelPlaceholders(tab: string, group: string): WordPanelControl[] {
  return wordPanelControls(tab, group).filter((control) => control.status === '占位')
}

/**
 * 步骤 3 匹配表：按钮 ID → 原子 ID。
 * 未匹配写 `—`；已点亮 / 已接通项必须指向真实原子，不得留空。
 */
export const WORD_CONTROL_ATOMS: Readonly<Record<string, string>> = {
  // 开始 · 剪贴板
  paste: 'clipboard-actions', cut: 'clipboard-actions', copy: 'clipboard-actions',
  undo: 'document-editing-core', redo: 'document-editing-core', 'select-all': 'document-editing-core',
  // 开始 · 字体 / 段落 / 样式
  'font-family': 'ribbon-home-controls', 'font-size': 'ribbon-home-controls', 'font-weight': 'ribbon-home-controls',
  bold: 'ribbon-home-controls', italic: 'ribbon-home-controls', underline: 'ribbon-home-controls',
  strike: 'ribbon-home-controls', highlight: 'ribbon-home-controls', raw: 'ribbon-home-controls',
  superscript: 'ribbon-home-controls', subscript: 'ribbon-home-controls', 'text-color': 'ribbon-home-controls',
  'font-grow': 'ribbon-font-size-step', 'font-shrink': 'ribbon-font-size-step',
  'bullet-list': 'ribbon-home-controls', 'numbered-list': 'ribbon-home-controls',
  'indent-decrease': 'ribbon-home-controls', 'indent-increase': 'ribbon-home-controls',
  'align-left': 'ribbon-home-controls', 'align-center': 'ribbon-home-controls',
  'align-right': 'ribbon-home-controls', 'align-justify': 'ribbon-home-controls',
  'line-spacing': 'ribbon-home-controls', 'paragraph-spacing': 'ribbon-home-controls',
  style: 'ribbon-home-controls', 'heading-1': 'ribbon-home-controls',
  'heading-2': 'ribbon-home-controls', 'heading-3': 'ribbon-home-controls',
  // 开始 · 编辑
  find: 'ribbon-find-replace-buttons', replace: 'ribbon-find-replace-buttons',
  // 插入 · 页面 / 表格 / 插图 / 链接 / 符号
  'page-break': 'ribbon-break-controls', 'blank-page': 'ribbon-break-controls',
  'insert-table': 'ribbon-structured-controls', 'edit-table': 'ribbon-structured-controls',
  'table-columns': 'ribbon-structured-controls',
  'image-path': 'ribbon-structured-controls', 'image-width': 'ribbon-structured-controls',
  'insert-image': 'ribbon-structured-controls', 'image-width-set': 'ribbon-structured-controls',
  'insert-link': 'ribbon-structured-controls',
  'cross-reference-insert': 'ribbon-cross-reference-picker',
  'page-number': 'ribbon-page-numbering',
  'insert-math-inline': 'ribbon-structured-controls', 'insert-math-block': 'ribbon-structured-controls',
  // 布局 · 页面设置 / 段落
  'page-margin': 'ribbon-page-controls', 'page-layout': 'ribbon-page-controls', 'doc-title': 'ribbon-page-controls',
  columns: 'ribbon-page-columns', breaks: 'ribbon-break-controls',
  'indent-left': 'ribbon-paragraph-metrics', 'indent-right': 'ribbon-paragraph-metrics',
  'space-before': 'ribbon-paragraph-metrics', 'space-after': 'ribbon-paragraph-metrics',
  'insert-include': 'ribbon-page-controls', 'switch-file': 'ribbon-page-controls',
  // 引用
  'insert-toc': 'ribbon-structured-controls', 'insert-footnote': 'ribbon-structured-controls',
  'insert-caption': 'ribbon-structured-controls', 'insert-reference': 'ribbon-structured-controls',
  'insert-label': 'ribbon-structured-controls',
  // 视图 · 显示
  'toggle-navigation-pane': 'navigation-pane-outline', 'nav-view-outline': 'navigation-pane-outline',
  'nav-view-thumbnails': 'page-thumbnails',
  // 外壳
  'quick-save': 'typk-single-file-lifecycle', 'quick-undo': 'document-editing-core',
  'quick-redo': 'document-editing-core', 'document-title': 'typk-single-file-lifecycle',
  'tab-file': 'presentation-refinement', 'tab-home': 'presentation-refinement',
  'tab-insert': 'presentation-refinement', 'tab-layout': 'presentation-refinement',
  'tab-references': 'presentation-refinement', 'tab-review': 'presentation-refinement',
  'tab-view': 'presentation-refinement',
  'backstage-back': 'backstage-v013-slots', 'backstage-open': 'typk-single-file-lifecycle',
  'backstage-save': 'typk-single-file-lifecycle', 'backstage-save-as': 'typk-single-file-lifecycle',
  'backstage-export': 'export-dialog-slot', 'backstage-options': 'appearance-theme',
  'info-properties': 'backstage-v013-slots',
  'save-as-location': 'typk-single-file-lifecycle', 'save-as-name': 'typk-single-file-lifecycle',
  'save-as-type': 'typk-single-file-lifecycle', 'save-as-save': 'typk-single-file-lifecycle',
  'export-create-pdf-xps': 'export-dialog-slot',
  'change-type-save-as': 'typk-single-file-lifecycle',
  'native-context-menu': 'document-editing-core'
}

/**
 * 步骤 3 判定表：按钮 ID → { wiring, command }。
 * lit 必须落在 WORD_PATCH_COMMANDS / WORD_PATCH_DIALOG_COMMANDS；
 * wired 不得落在其中（保存 / 视图 / 选项卡 / Backstage / 导航等不产生语法补丁）。
 */
export const WORD_CONTROL_WIRING: Readonly<Record<string, { wiring: 'lit' | 'wired'; command: string }>> = {
  paste: { wiring: 'lit', command: 'pasteClipboard' },
  cut: { wiring: 'lit', command: 'cutSelection' },
  copy: { wiring: 'wired', command: 'copySelection' },
  undo: { wiring: 'wired', command: 'dispatchUndo' },
  redo: { wiring: 'wired', command: 'dispatchRedo' },
  'select-all': { wiring: 'wired', command: 'dispatchSelectAll' },
  'font-family': { wiring: 'lit', command: 'setFontFamily' },
  'font-size': { wiring: 'lit', command: 'setFontSize' },
  'font-weight': { wiring: 'lit', command: 'setFontWeight' },
  bold: { wiring: 'lit', command: 'toggleStrong' },
  italic: { wiring: 'lit', command: 'toggleEmphasis' },
  underline: { wiring: 'lit', command: 'toggleUnderline' },
  strike: { wiring: 'lit', command: 'toggleStrikethrough' },
  highlight: { wiring: 'lit', command: 'toggleHighlight' },
  raw: { wiring: 'lit', command: 'toggleRaw' },
  superscript: { wiring: 'lit', command: 'toggleSuperscript' },
  subscript: { wiring: 'lit', command: 'toggleSubscript' },
  'text-color': { wiring: 'lit', command: 'setTextColor' },
  'font-grow': { wiring: 'lit', command: 'stepFontSize' },
  'font-shrink': { wiring: 'lit', command: 'stepFontSize' },
  'bullet-list': { wiring: 'lit', command: 'setBulletList' },
  'numbered-list': { wiring: 'lit', command: 'setNumberedList' },
  'indent-decrease': { wiring: 'lit', command: 'decreaseIndent' },
  'indent-increase': { wiring: 'lit', command: 'increaseIndent' },
  'align-left': { wiring: 'lit', command: 'setTextAlign' },
  'align-center': { wiring: 'lit', command: 'setTextAlign' },
  'align-right': { wiring: 'lit', command: 'setTextAlign' },
  'align-justify': { wiring: 'lit', command: 'setTextAlign' },
  'line-spacing': { wiring: 'lit', command: 'setParagraphLineSpacing' },
  'paragraph-spacing': { wiring: 'lit', command: 'setParagraphSpacing' },
  style: { wiring: 'lit', command: 'setParagraph' },
  'heading-1': { wiring: 'lit', command: 'setHeading1' },
  'heading-2': { wiring: 'lit', command: 'setHeading2' },
  'heading-3': { wiring: 'lit', command: 'setHeading3' },
  find: { wiring: 'wired', command: 'openFindPanel' },
  replace: { wiring: 'lit', command: 'openReplacePanel' },
  'page-break': { wiring: 'lit', command: 'insertBreak' },
  'blank-page': { wiring: 'lit', command: 'insertBlankPage' },
  'insert-table': { wiring: 'lit', command: 'insertTable' },
  'edit-table': { wiring: 'wired', command: 'openTableEditor' },
  'table-columns': { wiring: 'lit', command: 'setTableColumns' },
  'image-path': { wiring: 'wired', command: 'imagePathField' },
  'image-width': { wiring: 'wired', command: 'imageWidthField' },
  'insert-image': { wiring: 'lit', command: 'insertImage' },
  'image-width-set': { wiring: 'lit', command: 'setImageWidth' },
  'insert-link': { wiring: 'lit', command: 'insertLink' },
  'cross-reference-insert': { wiring: 'lit', command: 'insertCrossReference' },
  'page-number': { wiring: 'lit', command: 'setPageNumbering' },
  'insert-math-inline': { wiring: 'lit', command: 'insertMath' },
  'insert-math-block': { wiring: 'lit', command: 'insertMath' },
  'page-margin': { wiring: 'lit', command: 'setPageMargin' },
  'page-layout': { wiring: 'lit', command: 'setPageLayout' },
  'doc-title': { wiring: 'lit', command: 'setDocumentTitle' },
  columns: { wiring: 'lit', command: 'setPageColumns' },
  breaks: { wiring: 'lit', command: 'insertBreak' },
  'indent-left': { wiring: 'lit', command: 'setIndentLeft' },
  'indent-right': { wiring: 'lit', command: 'setIndentRight' },
  'space-before': { wiring: 'lit', command: 'setSpaceBefore' },
  'space-after': { wiring: 'lit', command: 'setSpaceAfter' },
  'insert-include': { wiring: 'lit', command: 'insertInclude' },
  'switch-file': { wiring: 'wired', command: 'switchActiveFile' },
  'insert-toc': { wiring: 'lit', command: 'insertToc' },
  'insert-footnote': { wiring: 'lit', command: 'insertFootnote' },
  'insert-caption': { wiring: 'lit', command: 'insertFigureCaption' },
  'insert-reference': { wiring: 'lit', command: 'insertReference' },
  'insert-label': { wiring: 'lit', command: 'insertLabel' },
  'toggle-navigation-pane': { wiring: 'wired', command: 'toggleNavigationPane' },
  'nav-view-outline': { wiring: 'wired', command: 'setNavigationPaneView' },
  'nav-view-thumbnails': { wiring: 'wired', command: 'setNavigationPaneView' },
  'quick-save': { wiring: 'wired', command: 'saveTypk' },
  'quick-undo': { wiring: 'wired', command: 'dispatchUndo' },
  'quick-redo': { wiring: 'wired', command: 'dispatchRedo' },
  'document-title': { wiring: 'wired', command: 'showDocumentName' },
  'tab-file': { wiring: 'wired', command: 'openBackstage' },
  'tab-home': { wiring: 'wired', command: 'selectTab' },
  'tab-insert': { wiring: 'wired', command: 'selectTab' },
  'tab-layout': { wiring: 'wired', command: 'selectTab' },
  'tab-references': { wiring: 'wired', command: 'selectTab' },
  'tab-review': { wiring: 'wired', command: 'selectTab' },
  'tab-view': { wiring: 'wired', command: 'selectTab' },
  'backstage-back': { wiring: 'wired', command: 'closeBackstage' },
  'backstage-open': { wiring: 'wired', command: 'openTypk' },
  'backstage-save': { wiring: 'wired', command: 'saveTypk' },
  'backstage-save-as': { wiring: 'wired', command: 'saveTypkAs' },
  'backstage-export': { wiring: 'wired', command: 'openExportPage' },
  'backstage-options': { wiring: 'wired', command: 'openOptionsPage' },
  'info-properties': { wiring: 'wired', command: 'showProperties' },
  'save-as-location': { wiring: 'wired', command: 'saveTypkAs' },
  'save-as-name': { wiring: 'wired', command: 'saveTypkAs' },
  'save-as-type': { wiring: 'wired', command: 'saveTypkAs' },
  'save-as-save': { wiring: 'wired', command: 'saveTypkAs' },
  'export-create-pdf-xps': { wiring: 'wired', command: 'openExportTool' },
  'change-type-save-as': { wiring: 'wired', command: 'saveTypkAs' },
  'native-context-menu': { wiring: 'wired', command: 'showDocumentContextMenu' }
}

/** 允许计入点亮率的命令：必须真的在 Typst 唯一真源上落语法补丁。 */
export const WORD_PATCH_COMMANDS: readonly string[] = [
  ...TYPESTORY_AST_COMMANDS,
  ...TYPESTORY_SYNTAX_COMMANDS,
  ...TYPESTORY_STRUCTURED_COMMANDS,
  ...TYPESTORY_PAGE_COMMANDS,
  ...TYPESTORY_V016_COMMANDS,
  'increaseIndent',
  'decreaseIndent',
  'cutSelection',
  'pasteClipboard'
]

/** 允许计入点亮率的对话框命令：对话框本身必须经唯一 SourceCommandPlan 通路落补丁。 */
export const WORD_PATCH_DIALOG_COMMANDS: readonly string[] = ['openReplacePanel']

/** 把步骤 3 的匹配与判定合并进规格条目；最终状态只允许四种。 */
export function withWordLighting(seeds: readonly WordPanelSeed[]): WordPanelControl[] {
  return seeds.map((control) => {
    const atomId = WORD_CONTROL_ATOMS[control.id] ?? '—'
    const entry = WORD_CONTROL_WIRING[control.id]
    if (!entry) {
      return { ...control, atomId, status: control.status === '不采用' ? '不采用' : '占位', wiring: undefined, command: undefined }
    }
    return {
      ...control,
      atomId,
      wiring: entry.wiring,
      command: entry.command,
      status: entry.wiring === 'lit' ? '已点亮' : '已接通'
    }
  })
}

export const WORD_PANEL_CONTROLS: WordPanelControl[] = withWordLighting(WORD_PANEL_SEEDS)
