/** Word 外壳、Backstage、状态栏与上下文选项卡规格（BSL 1.1，v0.1.6 步骤 2 建立，步骤 3 补齐匹配）。 */
import { withWordLighting, type WordPanelControl, type WordPanelSeed, type WordSeedStatus } from './word-panel-spec'

type Seed = [string, string, string, WordPanelControl['kind'], boolean, WordSeedStatus, string, string?, 'existing'?]
function controls(tab: string, group: string, seeds: Seed[]): WordPanelSeed[] {
  return seeds.map(([id, label, sourceKey, kind, basic, status, interaction, _unused, implementation]) => ({
    id, tab, group, label, kind, basic, status, sourceKey, interaction, implementation,
    atomId: '—'
  }))
}

const WORD_CHROME_SEEDS: WordPanelSeed[] = [
  ...controls('topbar', '快速访问', [
    ['quick-save', '保存', 'save', 'small', true, '待点亮', 'Ctrl+S 保存当前文档；已有 .typk 原子写回。', '', 'existing'],
    ['quick-undo', '撤销', 'shortcuts', 'small', true, '待点亮', 'Ctrl+Z 撤销；按钮态由撤销栈回显。', '', 'existing'],
    ['quick-redo', '重做', 'shortcuts', 'small', true, '待点亮', 'Ctrl+Y 重做；仅在撤销后可用。', '', 'existing']
  ]),
  ...controls('topbar', '文档', [
    ['document-title', '文档名', 'file', 'field', true, '待点亮', '显示 .typk 文档名，不显示 main.typ 等内部源码文件名。', '', 'existing'],
    ['top-search', '搜索', 'file', 'field', false, '占位', 'Word 顶栏搜索框；本轮不接搜索功能。']
  ]),
  ...controls('tabs', '选项卡', [
    ['tab-file', '文件', 'file', 'small', true, '待点亮', '打开 Backstage；Esc 或返回箭头关闭。', '', 'existing'],
    ['tab-home', '开始', 'shortcuts', 'small', true, '待点亮', 'Alt+H 打开开始选项卡。', '', 'existing'],
    ['tab-insert', '插入', 'shortcuts', 'small', true, '待点亮', 'Alt+N 打开插入选项卡。', '', 'existing'],
    ['tab-layout', '布局', 'layout', 'small', true, '待点亮', 'Alt+P 打开布局选项卡。', '', 'existing'],
    ['tab-references', '引用', 'toc', 'small', true, '待点亮', 'Alt+S 打开引用选项卡。', '', 'existing'],
    ['tab-review', '审阅', 'tracking', 'small', true, '待点亮', 'Alt+R 打开审阅选项卡。', '', 'existing'],
    ['tab-view', '视图', 'view', 'small', true, '待点亮', 'Alt+W 打开视图选项卡。', '', 'existing']
  ]),
  ...controls('context', '表格上下文', [
    ['table-design', '表设计', 'table', 'small', false, '占位', '仅在真实表格上下文出现、离表收起；本轮不常驻、不接功能。'],
    ['table-layout', '表布局', 'table', 'small', false, '占位', '仅在真实表格上下文出现、离表收起；本轮不常驻、不接功能。']
  ]),
  ...controls('backstage', '导航', [
    ['backstage-back', '返回', 'file', 'small', true, '待点亮', '返回文档；Esc 等效。', '', 'existing'],
    ['backstage-new', '新建', 'file', 'large', false, '占位', '新建文档；本轮不接。'],
    ['backstage-open', '打开', 'file', 'large', true, '待点亮', '打开一个 .typk 单文件。', '', 'existing'],
    ['backstage-save', '保存', 'save', 'large', true, '待点亮', '原子写回当前 .typk。', '', 'existing'],
    ['backstage-save-as', '另存为', 'save', 'large', true, '待点亮', '选择目标并另存为一个 .typk。', '', 'existing'],
    ['backstage-print', '打印', 'file', 'large', false, '占位', '打印当前文档；本轮不接。'],
    ['backstage-export', '导出', 'export', 'large', true, '待点亮', '进入导出页。', '', 'existing'],
    ['backstage-account', '账户', 'file', 'large', false, '占位', '账户与服务信息；本轮不接。'],
    ['backstage-options', '选项', 'options', 'large', true, '待点亮', '打开设置；外观三皮肤三模式在此可达。', '', 'existing']
  ]),
  ...controls('backstage', '信息', [
    ['info-properties', '属性', 'info', 'large', true, '待点亮', '只读显示文档名、Typst 版本、包/字体与同步状态。', '', 'existing'],
    ['info-protect', '保护文档', 'protect', 'large', false, '占位', '控制他人可做的更改；本轮不接。'],
    ['info-inspect', '检查文档', 'info', 'large', false, '占位', '检查隐藏数据与个人信息；本轮不接。'],
    ['info-history', '版本历史记录', 'info', 'large', false, '占位', '查看并还原以前版本；待用户拍板。'],
    ['info-manage', '管理文档', 'info', 'large', false, '占位', '浏览或恢复未保存文件；本轮不接。'],
    ['info-upload', '上传', 'info', 'small', false, '不采用', '需要云端账户与网络。'],
    ['info-share', '共享', 'info', 'small', false, '不采用', '需要云端账户与网络。'],
    ['info-copy-path', '复制路径', 'info', 'small', false, '不采用', '会暴露内部临时目录。'],
    ['info-open-location', '打开文件位置', 'info', 'small', false, '不采用', '会暴露内部临时目录。']
  ]),
  ...controls('backstage', '另存为', [
    ['save-as-location', '位置', 'save', 'large', true, '待点亮', '只选择 .typk 单文件，不把目录选择器作默认路径。', '', 'existing'],
    ['save-as-name', '文件名', 'save', 'field', true, '待点亮', '显示当前 .typk 文件名。', '', 'existing'],
    ['save-as-type', '文件类型', 'save', 'dropdown', true, '待点亮', '唯一类型为 .typk。', '', 'existing'],
    ['save-as-save', '保存', 'save', 'large', true, '待点亮', '原子写回同一 .typk。', '', 'existing'],
    ['save-as-recent', '最近', 'save', 'large', false, '占位', '最近文件列表；本轮不接。'],
    ['save-as-cloud', '云端位置', 'save', 'large', false, '不采用', '需要云端账户与网络。'],
    ['save-as-browse', '浏览', 'save', 'large', false, '占位', '打开文件选择；本轮不作为默认打开路径。']
  ]),
  ...controls('backstage', '导出', [
    ['export-create-pdf-xps', '创建 PDF/XPS 文档', 'export', 'large', true, '待点亮', '打开既有导出对话框；本项目只提供 PDF，XPS 不采用。', '', 'existing'],
    ['export-change-type', '更改文件类型', 'export', 'large', false, '占位', '进入更改文件类型页；本轮不接。']
  ]),
  ...controls('backstage', '更改文件类型', [
    ['change-type-save-as', '另存为', 'save', 'large', true, '待点亮', '另存为一个 .typk。', '', 'existing'],
    ['change-type-docx', 'Word 文档 (*.docx)', 'save', 'large', false, '不采用', '本轮禁止实现 docx 双向转换。'],
    ['change-type-doc', 'Word 97-2003 (*.doc)', 'save', 'large', false, '不采用', 'Typst 无原生目标且需外部转换。'],
    ['change-type-odt', 'OpenDocument (*.odt)', 'save', 'large', false, '不采用', '无等价语义映射。'],
    ['change-type-dotx', '模板 (*.dotx)', 'save', 'large', false, '不采用', '不是 .typk 单文件容器。'],
    ['change-type-txt', '纯文本 (*.txt)', 'save', 'large', false, '不采用', '会丢失排版与包/字体版本。'],
    ['change-type-rtf', 'RTF (*.rtf)', 'save', 'large', false, '不采用', '需第二富文本模型。'],
    ['change-type-mht', '单个文件网页 (*.mht)', 'save', 'large', false, '不采用', '依赖 HTML/CSS 近似排版。']
  ]),
  ...controls('status', '状态栏', [
    ['status-page', '页码', 'view', 'field', true, '占位', '显示当前页 / 总页数；本轮只保留位置。'],
    ['status-words', '字数', 'proofing', 'field', false, '占位', '显示字数；待用户拍板。'],
    ['status-language', '语言', 'proofing', 'field', false, '占位', '显示校对语言；待用户拍板。'],
    ['status-view', '视图快捷方式', 'view', 'small', true, '占位', '切换页面视图；本轮未接。'],
    ['status-zoom', '缩放', 'zoom', 'field', true, '占位', '显示与调整缩放；本轮未接。']
  ]),
  ...controls('context-menu', '右键菜单', [
    ['native-context-menu', '文档右键菜单', 'shortcuts', 'large', true, '待点亮', '由底座按真实目标提供菜单；本轮不另画第二套等价菜单。', '', 'existing']
  ])
]

export const WORD_CHROME_CONTROLS: WordPanelControl[] = withWordLighting(WORD_CHROME_SEEDS)
