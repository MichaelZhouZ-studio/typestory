# TypeStory 路线图与固定台账

> 版本纪律：每一轮推进 = 一个版本号 = 一次打包 + 一个 tag + 一个 Release。不覆盖旧 tag / Release；人工验收未完成前不把"待用户补验"改成"已通过"。
>
> 路线：甲路线（Typst 语法唯一真源、编译结果唯一视觉真源、编辑面盖在排版页面上、不维护第二份富文本模型）。**单文件交付（`.typk`）是不可让渡的产品硬红线**：任何一轮都不得因底座方便而把产品形态退化成文件夹 / 目录型工作区。

## v0.1.0 已推进（底座定型轮，2027-01-01）

- 全新仓库 `MichaelZhouZ-studio/typestory`，默认分支 `main`，全新 Git 历史。
- A0 四问核实报告：`docs/reports/base-assessment.md`（含"薄层二开 vs 从零自研"与再止损判定线结论：**未触发**）。
- 最小可运行骨架：Tylina v0.15.2 薄层接入；打开文档 → 真实 Typst 编译页面 → 点选改字 → 语法补丁 → 增量重编译 → 刷新编辑面；编译出错仍可编辑；主题三态；单实例转发。
- Word 式 Ribbon / Backstage **外壳骨架**：7 个 Ribbon 选项卡 + 9 个 Backstage 占位，**0 个功能按钮**。
- `npm run verify:all` 门禁（8 阶段：构建守卫、静态契约、单元、组件 SSR 结构、桌面构建、目录打包、冷启动冒烟、真机单实例端到端）。
- 文档台账：`docs/naming.md`、`docs/capability-map.md`（五列骨架）、`docs/roadmap.md`、`docs/tech-debt.md`、`docs/verify-guide.md`、`docs/word-reference.md`、`docs/release-signing.md`。
- `v0.1.0` 安装包 + 两枚 Ed25519 `.sig` + `updates/latest.json`，清单走 Release 资产通道。

## v0.1.0 还欠什么（明确不在 v0.1.0 范围）

- Ribbon 功能按钮（全部为空占位）。
- `.typk` 双击打开 / 保存回写 / 临时工作区生命周期（仅在 A0 给出方案）。
- 审阅 / 修订 / 批注与完整审阅流程（仅给真源边界方案）。
- 源码入口的"高级 / 需要时"薄层降级（v0.1.0 仅保留底座入口，未重构 UI 默认路径）。
- docx 双向、Typst 升级、`.typstyle`、数学/表设计/字体嵌入设置/版本历史等特色功能。
- 导出 PDF/PNG/SVG 的原生保存对话框自动验证（`nativeDialogVerified=false`，人工项）。
- 安装器美化、自动下载并替换安装。
- ARM64 / macOS / Linux 打包（仅 Windows x64）。

## v0.1.1 已推进（两阶段，定皮轮，2027-01-01）

- **阶段一（设计系统定稿，commit `b6560c8`）**：`DESIGN.md` + 两层 token（`tokens.css`）、`paper`/`ink` 双皮肤 × `system`/`light`/`dark` 三模式、单一首帧解析层、首帧无闪与原生窗口外观跟随、外壳重皮（7 选项卡名称与顺序不变）、原创品牌图标与 Lucide (ISC) 功能图标库。
- **阶段二（能力面按钮化①，commit `59305f5`）**：按图纸拼图判据在「开始」选项卡落地剪贴板/字体/段落/样式共 29 个真实控件；每个按钮只发 `TypeStoryRibbonCommand`，复用 AST 命令与纯函数 Typst 语法变换，经 `SourceCommandPlan` 校验与应用通路增量重编译；按钮态由 `inspectTypstTextContext` 从源码反查。五列 `docs/capability-map.md` 已更新文本/段落类为「已落地」。
- **门禁**：沿用既有 8 阶段名称与检查范围，新增断言并入 `component.shell-ssr`（`verify-design-tokens` + `verify-ribbon-syntax`）、`smoke.coldstart`、`e2e.runtime-single-instance`；8/8 全绿。
- 本轮不做：`.typk` 双击打开（v0.1.3）、docx 双向（v0.1.6）、任何特色功能、Typst 升 0.15、审阅重做。

## v0.1.1 还欠什么（明确不在 v0.1.1 范围）

- `.typk` 单文件双击打开、临时工作区不可见与保存回写全生命周期（v0.1.3）。
- 结构化元素（表格/图片/链接等）按钮化（v0.1.2）；Word 必需交集与不能实现清单（v0.1.4）；基础编辑体验收口（v0.1.5）。
- docx 双向、Typst 升 0.15、审阅重做、特色波次与样式包 `.typstyle`。
- 原生导出对话框与安装向导人工点击（`nativeDialogVerified=false`，待用户补验）；K1–K10 人工验收清单见 `README.md` §9。

## v0.1.2 已完成（阶段一 + 阶段二均已提交并发版）

- **阶段一（已提交）**：
  - `classic`（经典蓝）作为第三组 Global 取值：三套皮肤 `paper` / `ink` / `classic` × 三模式 = 9 组合，最小对比度 ≥ 5.11:1（classic light 6.38:1 / dark 6.55:1）；硬朗边缘取值逐项写入 `DESIGN.md`；`verify-design-tokens` 扩到 9 组合与 classic 硬边断言。
  - 移除 Electron 原生应用菜单栏（`Menu.setApplicationMenu(null)`）与「工作区」侧栏（`AppSurface` 不再渲染 `WorkspaceSidebar` / `WorkspaceSidebarDrawer`，`data-workspace-sidebar-collapsed="true"`）。
  - 全参考库原子库 `docs/ui-atoms.md` + Legacy Audit（29 个已落地控件逐项建表）：字色按钮收敛到底座 `TextColorControl` 原子（唯一取色实现）；字体下拉数据源改为 FontBook（`tinymist.getResources(/fonts)` → `normalizeFontResource`）。
  - Backstage 四页位置骨架（信息 / 另存为 / 导出 / 更改文件类型）+ `docs/backstage-slots.md`（含资料资产：内置 AI 对话框、API 接口，只登记不实现）。
  - `docs/word-exclusions.md` 打叉判读基线（截图未到达，逐图编号列标注待补图）。

- **阶段二（已提交 `6320048`）**：结构化元素按钮 12 项真机闭环（插入表格 / 表格列轨 / 底座表格编辑器桥接、插图与宽度改写、题注、行内/块公式、链接、脚注、标签、交叉引用、目录）；`createInsertMenuEdit` 与底座表格编辑器原子复用；7 枚 Lucide (ISC) 图标；preload `onState` 重放修复；旧 `out` / `win-unpacked` 可逆移出与打包证据断言；`capability-map` 五列更新。
- **发版已完成**：版本号 0.1.2、`TypeStory-0.1.2-win-x64.exe` + 两枚 Ed25519 签名 + `latest.json`（Release 资产通道直连验签通过，ghproxy 镜像 fetch failed 如实记录）、tag `v0.1.2`、GitHub Release、终报 `docs/reports/v0.1.2-final.md`。
- **v0.1.2 还欠什么**：人工验收 L1–L13 待用户补验；`docs/word-exclusions.md` 逐图编号待用户补传截图；`nativeDialogVerified=false` 保持如实。

## 后续版本顺序（固定，不跳号合并）

### v0.1.2 — 结构化元素（已完成并发版）

- 沿 `docs/capability-map.md` 接入链接、图片、表格、公式、题注、脚注、标签、交叉引用、目录的结构化元素语法能力按钮；每个按钮保持"点击 → 语法补丁 → 真实渲染 → 源码反查 → 按钮态回显"闭环（真机 12 项）。
- 阶段一（外壳归位 + classic 皮肤 + 原子化复用 + Backstage 位置骨架）与阶段二均已提交；8 阶段门禁全绿。

### v0.1.3 — 单文件容器 `.typk` 双击打开与全生命周期（**产品硬红线**）

- `.typk`（typst-pack 格式）打开：单文件 → 内部临时工作区（系统临时目录，对普通用户不可见）→ 编译。
- 编辑：临时工作区内的 `.typ` 源码变更即唯一真源；自动保存 / 手动保存只写回**同一个 `.typk`**（原子替换）。
- sidecar 方案：按 A0 报告采用"标准项目文件内 sidecar（`[[files]]` 声明）"或等价的单文件内嵌方案；打开旧文档时缺省不报错。
- 字体与包随 `.typk` 携带（`[[fonts]]` / `[[packages]]`，`embedded = true`）以保证换机器不变样。
- 普通用户默认打开/保存路径不再出现目录选择器 / 工作区选择器；文件 Backstage 的打开、保存、另存为只面向单个文件。
- 门禁必须包含：真实 `.typk` 夹具的打开→编辑→保存→再打开 round-trip；不得以 mock 代替。

### v0.1.4 — Word 必需交集与"不能实现清单"

- 冻结普通用户从 Word 迁移所必需的最小能力交集（文本样式、段落、列表、表格基础、图片、页面设置、脚注/引用基础、导出 PDF 等），逐条映射到 Typst 能力面。
- 同时产出**不能实现清单**：Word 特性在 Typst 语义下无法一一对应者（例如 Word 式修订标记、域代码、部分对象布局、OMML 原生公式等）给出理由与替代路径，不假装等价。
- 中文排版细则（标点挤压、行距语义差异）进入对照表。

### v0.1.5 — 基础编辑体验收口

- 收敛源码入口为"高级 / 需要时"：Split 不作为默认主视图，Source Lens / Preamble 保留精细控制；补齐撤销重做、中文输入、选区边界、编译出错降级与按钮态回显的端到端回归。

### v0.1.6 — docx 双向转换 / Typst 升 0.15 / 审阅重做

- 导入 `.docx` → 转 Typst 源码（保留结构映射报告与丢失清单）；导出 `.docx` 仅供交换，**不**作为 TypeStory 编辑格式。
- 明确文档：docx 往返不保证像素级一致；TypeStory 的 canonical 状态始终是 `.typ` 源码 / `.typk` 容器。
- 与 WPS / Word 的真实打开验证属于人工项，自动门禁只做文件级 round-trip 结构与内容断言。

### v0.2.0 起 — 特色波次（**入口已预留 / 实现方案待逐条确认**）

以下均为候选波次，不是已批准方案，逐条确认后才进入实现：

- 审阅 / 修订 / 批注工作流（`state` 只存审阅数据与锚点，不存第二份文档模型）。
- 样式包 `.typstyle`（仅命名已冻结；打包与语义待确认）。
- 数学 / 理科特色（Math Lens 增强、公式面板）。
- 表格设计层（表样式、单元格交互，仍只写 Typst 源码）。
- 字体嵌入设置页（`[[fonts]]` 精细控制）。
- 版本历史 / Git 集成。
- 模板生态、协作与更多平台打包。

> 上述每一项在 `docs/capability-map.md` 中标注为"入口已预留 / 实现方案待逐条确认"；在逐条确认前不得以"已批准"写入 CHANGELOG 或 Release 说明。
