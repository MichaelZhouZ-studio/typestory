# Changelog

本项目的版本号只跟“有没有变动并打包”走：每一轮推进 = 一个版本号 = 一次打包 + 一个 tag + 一个 Release。

## [0.1.6] - 未发版（发版时补日期）

Word 面板推倒重建轮（步骤 1 → 3 顺序推进，三步各自独立 commit，统一一个 `v0.1.6` tag、一个 Release、一次打包）：

步骤 1（参考项目 / 底座 / 现有台账全量原子化拆解）：

- 归档任务书原文 `docs/prompts/v0.1.6-rebuild.md`；开工实测与小样本关卡归档 `docs/reports/v0.1.6-step0.md`。
- 产出唯一正式产物 `docs/rebuild-atoms.md`：正式原子 112 条（README 30 + Tylina 50 + `.typk` / 语言资源积木 4 + 既有 TypeStory 28），每条固定 12 字段；另有 10 条能力小样本单独保留、不计覆盖度。
- 门禁 `scripts/typestory/verify-rebuild-atoms.mjs` 并入既有 `contracts.repo-truth`（30 checks），不新增第九阶段。

步骤 2（重建 Word 面板空架子 + 运行时字体模块）：

- 规格单一真源 `word-panel-spec.ts` / `word-chrome-spec.ts` 同时驱动外壳与 `docs/word-panel-spec.md`：226 个规格条目、22 行截图逐处对照表、129 个未点亮占位、80 个既有入口、17 个不采用项，功能假按钮数 `0`。
- P0-2A 字体：主进程无第三方依赖扫描当前机器字体目录并解析 SFNT / TTC family 名，与 Tinymist FontBook 取大小写不敏感精确交集；搜索与选择合并为同一个 `role="combobox"`；删除静态五项兜底；扫描失败明确显示「字体服务不可用」；不存在的字体命令被拒绝，不写源码、不污染撤销栈。
- P0-2B 顶栏归位：顶栏不再渲染皮肤 / 模式快捷切换，三皮肤 × 三模式统一进入 Backstage「选项」。
- P0-2C Word 外壳：标题栏、快速访问、七个固定选项卡、Ribbon、状态栏、Backstage 四页、选项设置、条件式表格上下文选项卡；未点亮项一律 `aria-disabled` 非交互占位。

步骤 3（按钮 ↔ 原子匹配并点亮基础功能）：

- 226 个控件逐条填「对应原子 ID」；状态词表收敛为 已点亮 / 已接通 / 占位 / 不采用。
- 新点亮：分页（复用底座 `createInsertMenuEdit('page-break')`）、空白页、分栏符、页码、分栏、增大 / 减小字号、左 / 右缩进、段前 / 段后、交叉引用目标选择、替换按钮（打开底座既有面板，替换走唯一补丁通路）；新登记 7 枚白名单功能原子。
- 全部经既有 `prepareSourceCommand → validate → applySourceCommandPlan` 唯一通路；按钮态（含插入类命令的「光标相邻记号」）从 Typst 源码反查。
- **真实点亮率 57 / 105 = 54.3%，未达 80% 目标**：37 条已接通但不产生语法补丁，11 条未点亮且逐条有原因（清除格式与符号面板无可信补丁通路；更新目录 / 下一条脚注 / 页面视图 / 标尺 / 缩放 / 状态栏三项属导航或呈现）。不收窄分母、不用假按钮凑数。
- 门禁：分母锁定 105；lit 命令必须真的落语法补丁、wired 命令必须不落；生成文档必须写出真实点亮率；未点亮项必须保留原因表。

文档台账同步：`docs/feature-atoms.md`（7 枚新原子）、`docs/ui-atoms.md`（Legacy Audit 56 → 70 行）、`docs/capability-map.md`、`docs/word-exclusions.md`（§4 未点亮原因）、`docs/word-feature-coverage.md`、`docs/backstage-slots.md`、`docs/verify-guide.md`、`docs/tech-debt.md`（TS-D26–TS-D28）、`docs/roadmap.md`（v0.1.7 起队列暂挂待拍板）。

## [0.1.5] - 2027-01-02

中文文件集中维护 + 基础编辑体验收口轮（步骤 0 → 5 顺序推进，统一一个 tag 与一个 Release）：

步骤 0（开工实测与前置核账）：

- 实测 v0.1.4 已上线、`latest.json` 指向 0.1.4、直连端点 `200 / 0.1.4 / 签名匹配`、功能原子 21（10 启用 / 11 隔离 / 12 挂载点）、`docs/prompts/` 历轮原文链齐备；归档 `docs/reports/v0.1.5-step0.md` 与 `docs/prompts/v0.1.5.md` 原文。
- 照直报告三处台账与实物不一致：v0.1.4 注册表未登记大纲 / 页面缩略图 / 标准快捷键 / 富错误诊断四枚底座能力；五个中文活文件中文表述过期；Release 清单 `highlights` 对 0.1.2–0.1.4 回落 v0.1.0 文案。

步骤 1（中文文件集中维护，本轮核心项，先做、单独提交）：

- `docs/naming.md`：标题与版本号更新到 v0.1.5；新建「中文术语表（唯一中文口径）」，冻结叙页、纸页 / 墨夜 / 经典蓝、跟随系统 / 浅色 / 深色、七个 Ribbon 选项卡（文件 / 开始 / 插入 / 布局 / 引用 / 审阅 / 视图）、Backstage 四页（信息 / 另存为 / 导出 / 更改文件类型）、`.typk` 单文件文档、能力面、语法补丁、增量重编译、按钮态回显、白名单原子 / 隔离原子、挂载点、更新清单、导航窗格、页面缩略图等概念的中文名；补「口径规则（五个中文活文件共用）」与「禁用的术语漂移（禁用别名）」。
- `README.md`：§1 本轮范围改为 v0.1.5 步骤 0–5；§5 目录导航补齐历轮任务书原文与各台账；§8 已知限制刷新到 v0.1.5；§9 新增 O1–O14 人工验收清单（全标「待用户补验」）。
- `CHANGELOG.md`：新增 `[0.1.5]` 条目，历史条目原样保留。
- `docs/roadmap.md`：补齐 v0.1.2、v0.1.3「已推进」段落与 v0.1.5 推进状态；后续版本顺序与推进表保持不变。
- Release notes 摘要：`scripts/typestory/release-manifest.mjs` 的 `highlights` 改为按版本输出（修复 0.1.2–0.1.4 回落 v0.1.0 文案），补 0.1.5 中文摘要。
- 门禁：新增中文维护断言并入既有 `contracts.repo-truth` 阶段（术语表与五个活文件对齐、验收清单中文且全「待用户补验」、禁用别名不出现、历史英文技术文档未批量改写、UI 冻结标签仍中文）；`npm run verify:all` 仍为 8 阶段。
- 未做：不回头批量翻译历史已发布版本的技术文档、英文提交信息与历史 Release notes；`docs/` 英文技术文档不全量译中文；不做每轮双语同步。

步骤 2 / 阶段一（白名单批准回填 + 显示 / 导航 / 诊断层）：

- 功能原子注册表 21 → 25 枚（14 启用 / 11 隔离）：「隔离 → 白名单批准」启用 4 枚底座既有能力——导航窗格（大纲）、页面缩略图（同位置切换）、标准键盘快捷键（Ctrl+S 保存 / Ctrl+F 查找 / Ctrl+B·I·U 行内样式 / Ctrl+Z·Y 撤销重做兜底）、富错误诊断（中文类别 / 位置 / 解释 / 建议，保留上一帧与可继续输入）；全部复用底座零件，未新写等价实现。
- 「视图」选项卡显示分组落地导航窗格开关与大纲 / 缩略图切换（`RibbonViewControls`，命令经 `TypeStoryRibbonCommand` 唯一通路，按钮态 `aria-pressed` 回显）；不新增选项卡、不改 7 选项卡名称与顺序。
- `docs/ui-atoms.md` Legacy Audit 扩展到 49 行（29 文本段落 + 12 结构化 + 5 页面级 + 3 视图 / 显示），自生成且未挂接原子 = 0。
- 门禁：契约新增阶段一断言（4 原子白名单、底座零件复用、7 选项卡不变）；E2E 新增导航窗格开合 / 视图切换 / 快捷键真按键 / 诊断中文断言。

步骤 3 / 阶段二（编辑动作层收口）：

- 复制粘贴保格式：开始 → 剪贴板组新增粘贴 / 剪切 / 复制按钮（29 → 33 控件，新增 Lucide 图标 copy / scissors / clipboard-paste，共 44 枚）；自有 MIME 携带 Typst 源，自有源按语法补丁原样落盘（保格式），跨应用纯文本粘贴降级为转义文本；E2E 剪切 → 粘贴字节级还原。
- 查找替换：编辑面查找面板新增替换行（Ctrl+H 展开），替换 / 全部替换经 `validate → applySourceCommandPlan` 唯一通路落成语法补丁并增量重编译，含陈旧偏移防护；**不把 `.typ` 源码面板当查找界面**；正则 / 全字匹配按四条取舍判据归入不能实现清单。
- 撤销栈显式化：撤销 / 重做按钮态回显 `canUndo` / `canRedo`（Monaco undo-redo service 反查，`aria-disabled`）；重做恢复同一结果且选区保持；保存走主进程原子写回，不清空撤销栈（与 Word 一致）。
- 导出体验收口：Backstage「创建 PDF/XPS 文档」槽位点亮（v0.1.5），打开既有导出对话框（Backstage 随之关闭）；快速导出不静默覆盖（自动追加 `-1` / `-2` 序号），草稿映射不污染原 `.typk`；快速导出提示文案中文化（保留原始诊断）；不改导出内核、不新增格式。
- 功能原子注册表 25 → 28 枚（17 启用 / 11 隔离）：登记 `clipboard-actions` / `find-replace` / `export-dialog-slot`，全部复用底座通路。
- 台账：`capability-map.md`（v0.1.5 进度 + 复制粘贴 / 查找替换 / 撤销 / 导出五行状态）、`word-feature-coverage.md`（编辑组交集 + 导航窗格 + 导出状态，正则 / 全字匹配入不能实现清单）、`backstage-slots.md`（导出槽位点亮）、`ui-atoms.md`（Legacy Audit 49 → 56）、`NOTICE.md`（Lucide 44 枚）。
- 门禁：SSR / 冷启动控件计数 30 → 33；E2E 新增四项阶段二闭环（剪贴板往返、撤销重做确定性、Ctrl+H 替换全部、导出对话框中文状态「已导出 1 个文件」）。

## [0.1.4] - 2027-01-02

归位轮（阶段一 + 阶段二，统一一个 tag 与一个 Release）：

步骤 0：补完 v0.1.3 上线收口（main push、tag `v0.1.3`、Release 4 资产、`latest.json` 直连 `200 / 0.1.3 / 签名匹配`）。

阶段一（功能原子化 + 白名单回填 + 残影 P0 + UI 呈现精修）：

- 11 张 Word 打叉截图逐图收口（20 条判读，TS-D23 关闭；顶栏搜索/自动保存按图校正为未打叉；表设计/表布局边界复核为非常驻上下文层），原图归档 `docs/media/word-exclusions/`。
- 新建 `docs/feature-atoms.md` 与注册层单一真源 `typestory-feature-registry.ts`（10 已启用 / 11 隔离）；AI 对话侧栏、双栏、版本历史、批注/审阅、AI 魔法星五枚残影按五项摘注册，诊断/引导弹窗回归纯诊断态、功能入口 0；不删 Tylina 底座源码。
- 下拉/浮层精修：351 个本机字体族可搜索过滤、键盘导航与无障碍标签、四类交互态、选中态回显；仅消费 `--ts-*` token 并参照 Fluent 2 / shadcn / Radix 规范思路（零代码复制）；修复包裹型纯函数语法命令选区映射使按钮态源码反查真正通过；唯一取色原子不回退。

阶段二（Word 必需交集与不能实现清单）：

- 新建 `docs/word-feature-coverage.md`：交集逐项状态 + 不能实现清单逐条原因（XPS 与 `.doc`/`.odt`/`.dotx`/`.rtf`/`.mht`/`.txt` 等）+「Word 有但 Typst 原生弱」待用户拍板清单；不新增按钮、不硬做格式、不改 7 选项卡。
- 门禁仍为 8 阶段且断言收紧（23 项 contracts、`feature-atoms` 12 处挂载点、E2E `featureGateAudit` 与 351 字体过滤），`npm run verify:all` 8/8 全绿；`nativeDialogVerified=false` 如实保留。

## [0.1.3] - 2027-01-01（上线收口见 `docs/reports/v0.1.3-online-closure.md`）

单文件交付轮（阶段一 + 阶段二）：

阶段一（`.typk` 单文件全生命周期）：

- 按 A0 既有方案落地 typst-pack v2 标准容器：`packages/editor-host/src/typestory-package.ts` + `apps/desktop/src/main/typestory-package/service.ts`，fflate ZIP 读写、声明式 `[[files]]` SHA-256 校验、标准 `project/.typestory/state.json` 私有 sidecar、拒绝未声明 ZIP 成员。
- 打开时解到 C 盘内部临时工作区（对用户完全不可见）；编辑仍落 Typst 语法补丁与增量重编译；保存/另存为原子写回同一 `.typk` 并做写后读回比对；坏文件给中文诊断回首页、不白屏。
- 注册 `.typk` 双击文件关联与启动参数/单实例转发；普通用户标题栏显示文档名而非 `main.typ`；Backstage 点亮归属 v0.1.3 的 6 个位置（属性/位置/文件名/文件类型/保存/另存为），其余仍 `aria-disabled` 占位，资料资产仍只登记。

阶段二（页面级能力与能力面闭合）：

- 「布局」选项卡落地 5 个页面级真实控件：页边距 / 纸张布局 / 文档标题 / include 源文件 / 同文档多文件切换，全部经纯函数语法变换 → 校验 → 唯一语法补丁通路，按钮态从源码反查。
- `docs/capability-map.md` 能力面全集闭合定稿；源码入口层（自定义包块 / `#show` / `#let` / 脚本 / 数据加载 / 块级代码）登记为「高级/需要时」不伪装成按钮。
- `npm run verify:all` 8/8 全绿；`docs/word-exclusions.md` 逐图编号仍如实标注待补图，列为 v0.1.4 前置必须补齐项；`nativeDialogVerified=false` 如实保留。

## [0.1.2] - 2027-01-01

外壳归位 + 经典蓝皮 + 原子化复用 + 结构化元素按钮轮（两阶段提交，统一发版）：

阶段一（外壳归位 / 经典蓝 / 原子化复用 / 向前核查）：

- `classic`（经典蓝）作为第三组 Global 取值：3 皮肤 × 3 模式 = 9 组合，硬朗边缘（0–2px 圆角、1px 实描边、扁平实色块状态、0ms 动效），最小对比度 ≥ 5.11:1；沿用两层 token 与唯一首帧主题解析层。
- 移除 Electron 原生应用菜单栏与「工作区」侧栏；文档生命周期归 Backstage 位置骨架；Backstage 四页（信息 / 另存为 / 导出 / 更改文件类型）仅摆不可交互占位，无假按钮。
- 新建全参考库原子台账 `docs/ui-atoms.md` 与 29 个已落地控件「Legacy Audit」向前核查；Ribbon 字色收敛到底座 `TextColorControl` 原子（唯一取色实现），字体下拉数据源改为 FontBook 真实枚举（`tinymist.getResources('/fonts')` → `normalizeFontResource`）。
- 资料资产登记：内置 AI 对话框 / API 接口只登记文字资料与归属，无空壳命令、占位 API 或新依赖；Word 打叉判读基线 `docs/word-exclusions.md`；`docs/tech-debt.md` 记录 TS-D16–D20。

阶段二（能力面按钮化② · 结构化元素）：

- 「插入」/「引用」选项卡落地 12 项结构化闭环：表格插入/列轨改写/底座表格编辑器桥接、插图与宽度改写、题注、行内与块公式、链接、脚注、标签、交叉引用、目录；全部经 `preparePureSyntaxCommand` / 底座 `createInsertMenuEdit` → 校验 → 唯一语法补丁通路，按钮态从源码反查。
- 复用底座 `createInsertMenuEdit` 与表格编辑器原子、FontBook、文字颜色控件；Lucide (ISC) 图标由 34 枚扩至 41 枚，登记于 `NOTICE.md` 与 `DESIGN.md`。
- preload `onState` 订阅回放最后一次按钮态，修复控件重挂载回落空态；旧 `out` / `win-unpacked` 可逆移出避开宿主批量删除保护，包装断言本轮 asar 证据并支持 `TYPESTORY_ELECTRON_DIST` 离线 Electron 二进制。
- 门禁仍为 8 阶段：`npm run verify:all` 全绿（12 项结构化真机闭环、3 皮肤 × 3 模式、7 项文本段落闭环、9 组合 token 与外观回读、单实例转发）；`nativeDialogVerified=false` 如实保留。

## [0.1.1] - 2027-01-01

定皮轮（阶段一 + 阶段二）：

- 设计系统 `DESIGN.md` + 两层 token（`tokens.css`）：Global 灰阶 10 级 / 品牌 16 级 / 4px 间距 / 完整字阶 / 圆角阴影动效；Semantic 角色含 `-foreground` 配对，组件只消费语义 token。
- `paper`（纸页）与 `ink`（墨夜）两套皮肤 × `system` / `light` / `dark` 三模式；单一首帧解析层 `first-frame.js`（CSP 哈希内联）、`data-skin × data-mode` 双属性、首帧无闪、原生窗口外观跟随。
- 外壳重皮：消除 v0.1.0 骨架态的巨型标题、重复标题、虚线占位框与内部调试文案；7 个选项卡名称与顺序不变。
- 原创品牌图标母版与多尺寸 `.ico` / PNG / social preview（3 个原创候选亮暗底预览）；功能图标统一使用 Lucide (ISC) 34 枚 SVG，`third_party/lucide/LICENSE` 登记。

阶段二（能力面按钮化① · 文本与段落）：

- 按「图纸拼图判据」在「开始」选项卡落地剪贴板/字体/段落/样式共 29 个真实控件；7 个选项卡名称与顺序不变，其余选项卡与 Backstage 保持占位、无假按钮。
- 每个按钮只发 `TypeStoryRibbonCommand`，经既有 AST 命令或纯函数 Typst 语法变换（`preparePureSyntaxCommand`）落成语法补丁，校验后增量重编译；按钮态由 `inspectTypstTextContext` 从 Typst 源码反查，不引入第二富文本模型或第二套 CSS 排版引擎。
- `docs/capability-map.md` 五列台账更新文本/段落类为「已落地」；未落地项逐条写明原因与归属轮次。
- 门禁仍为 8 阶段：新增 `verify-ribbon-syntax.mjs`（7 项纯函数语法闭环 + 14 项源码反查）并入 `component.shell-ssr`，真机 E2E 增加 7 项按钮闭环、撤销/重做与 2 皮肤 × 2 外观组合按钮态验证；`npm run verify:all` 8/8 全绿。
- `docs/reports/v0.1.0-final.md` 归入仓库 `docs/reports/`，本轮零 D 盘写入。

## [0.1.0] - 2027-01-01

首轮「底座定型」：

- 全新仓库、全新 Git 历史；默认分支 `main`。
- 以 Tylina v0.15.2（MIT）为底座做薄层二开，保留其 MIT 版权与许可文本（见 `NOTICE.md`、`third_party/tylina/LICENSE`、`third_party/tinymist/LICENSE`）。
- A0 四问核实报告：`docs/reports/base-assessment.md`。
- 最小可运行骨架：真实 Typst 编译页面上的点选改字 → 语法补丁 → 增量重编译 → 编辑面刷新；编译出错仍可编辑；主题浅/深/跟随系统；单实例；导出 PDF/PNG/SVG。
- Word 式 Ribbon / Backstage **外壳骨架**（仅选项卡与空分组占位，不填功能按钮）。
- `npm run verify:all` 门禁（8 阶段）：构建守卫、静态/许可契约、清单/签名单元测试、真实组件 SSR 结构、electron-vite 构建、electron-builder 目录打包、冷启动冒烟、真机端到端（单 Electron 实例）；另提供 Release 后直连/镜像端点校验脚本。
- 命名冻结、能力面五列骨架、Roadmap、技术债台账、验证指南、Word 参照表。
- 发版：`TypeStory-0.1.0-win-x64.exe` 安装包 + 两枚 `.sig` + `latest.json`，更新清单走 Release 资产通道。
