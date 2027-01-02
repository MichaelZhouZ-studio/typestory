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

- **阶段一（设计系统定稿，commit `b6560c8`）**：`DESIGN.md` + 两层 token（`tokens.css`）、纸页（`paper`）与墨夜（`ink`）两套皮肤 × 跟随系统（`system`） / 浅色（`light`） / 深色（`dark`）三模式、单一首帧解析层、首帧无闪与原生窗口外观跟随、外壳重皮（7 选项卡名称与顺序不变）、原创品牌图标与 Lucide (ISC) 功能图标库。
- **阶段二（能力面按钮化①，commit `59305f5`）**：按图纸拼图判据在「开始」选项卡落地剪贴板/字体/段落/样式共 29 个真实控件；每个按钮只发 `TypeStoryRibbonCommand`，复用 AST 命令与纯函数 Typst 语法变换，经 `SourceCommandPlan` 校验与应用通路增量重编译；按钮态由 `inspectTypstTextContext` 从源码反查。五列 `docs/capability-map.md` 已更新文本/段落类为「已落地」。
- **门禁**：沿用既有 8 阶段名称与检查范围，新增断言并入 `component.shell-ssr`（`verify-design-tokens` + `verify-ribbon-syntax`）、`smoke.coldstart`、`e2e.runtime-single-instance`；8/8 全绿。
- 本轮不做：`.typk` 双击打开（v0.1.3）、docx 双向（v0.1.6）、任何特色功能、Typst 升 0.15、审阅重做。

## v0.1.1 还欠什么（明确不在 v0.1.1 范围）

- `.typk` 单文件双击打开、临时工作区不可见与保存回写全生命周期（v0.1.3）。
- 结构化元素（表格/图片/链接等）按钮化（v0.1.2）；Word 必需交集与不能实现清单（v0.1.4）；基础编辑体验收口（v0.1.5）。
- docx 双向、Typst 升 0.15、审阅重做、特色波次与样式包 `.typstyle`。
- 原生导出对话框与安装向导人工点击（`nativeDialogVerified=false`，待用户补验）；K1–K10 人工验收清单见 `README.md` §9。

## v0.1.2 已推进（外壳归位 + 结构化元素，两阶段，2027-01-01）

- **阶段一（外壳归位 / 经典蓝 / 原子化复用 / 向前核查）**：经典蓝（`classic`）第三组 Global 取值，三皮肤（纸页 / 墨夜 / 经典蓝）× 三模式（跟随系统 / 浅色 / 深色）9 组合，经典蓝硬朗边缘（圆角 ≤ 2px、1px 实描边、0ms 动效）；移除原生菜单栏与「工作区」侧栏；新建 `docs/ui-atoms.md` 与 29 个已落地控件「Legacy Audit」向前核查；Ribbon 字色收敛到底座唯一取色原子，字体下拉数据源改为 FontBook 真实枚举；Backstage 四页位置骨架（信息 / 另存为 / 导出 / 更改文件类型）与资料资产登记（AI 对话框 / API 接口只登记不实现）。
- **阶段二（能力面按钮化② · 结构化元素）**：「插入」/「引用」选项卡落地 12 项结构化闭环（表格插入 / 列轨改写 / 底座表格编辑器桥接、插图与宽度改写、题注、行内与块公式、链接、脚注、标签、交叉引用、目录），复用底座 `createInsertMenuEdit` 与表格编辑器原子；Lucide (ISC) 图标由 34 枚扩至 41 枚；`docs/capability-map.md` 五列台账更新。
- **门禁**：8 阶段全绿（12 项结构化真机闭环、3 皮肤 × 3 模式、7 项文本段落闭环、9 组合 token 与外观回读、单实例转发）；`nativeDialogVerified=false` 如实保留。
- **v0.1.2 还欠什么**：`.typk` 单文件双击与保存回写（v0.1.3）；L1–L13 人工验收待用户补验（见 `README.md` §9）。

## v0.1.3 已推进（单文件交付轮，两阶段，2027-01-01；上线收口见 `docs/reports/v0.1.3-online-closure.md`）

- **阶段一（`.typk` 单文件全生命周期）**：按 typst-pack v2 标准容器落地 `packages/editor-host/src/typestory-package.ts` + `apps/desktop/src/main/typestory-package/service.ts`（fflate ZIP 读写、声明式 `[[files]]` SHA-256 校验、标准 `project/.typestory/state.json` 私有 sidecar、拒绝未声明成员）；打开解到 C 盘内部临时工作区、保存 / 另存为原子写回同一 `.typk` 并写后读回；注册 `.typk` 双击文件关联与单实例转发；坏文件中文诊断回首页；标题栏显示文档名；Backstage 点亮归属 v0.1.3 的 6 个位置。
- **阶段二（页面级能力与能力面闭合）**：「布局」选项卡落地 5 个页面级真实控件（页边距 / 纸张布局 / 文档标题 / include 源文件 / 同文档多文件切换）；`docs/capability-map.md` 能力面全集闭合定稿；源码入口层保留为「高级 / 需要时」不伪装成按钮。
- **门禁**：8/8 全绿；M1–M12 人工验收待用户补验；当时因本地代理 `github.com:443` CONNECT 504 仅本地实现，后于 v0.1.4 步骤 0 完成上线收口。

## v0.1.4 已完成（归位轮，阶段一 + 阶段二均已提交并发版）

- **步骤 0 上线收口**：`v0.1.3` main push、tag `v0.1.3`、Release 4 资产与 `latest.json` 直连端点 `200 / 0.1.3 / 签名匹配`（见 `docs/reports/v0.1.3-online-closure.md`）。
- **步骤 1 / 阶段一**：补传 11 张 Word 打叉截图逐图收口（TS-D23 关闭）；`docs/feature-atoms.md` + 注册层单一真源（10 已启用 / 11 隔离）；AI 对话侧栏、双栏、冒烟引导弹窗五枚残影五项摘注册；字体/字号下拉呈现精修（351 族搜索过滤、四态、无障碍标签）；`verify:all` 8/8。
- **阶段二**：`docs/word-feature-coverage.md` Word 必需交集逐项状态 + 不能实现清单逐条原因（XPS 与 `.doc`/`.odt`/`.dotx`/`.rtf`/`.mht`/`.txt` 等）+ 「Word 有但 Typst 原生弱」待用户拍板项；不新增按钮、不硬做格式。
- **v0.1.4 还欠什么**：人工验收 N1–N14 待用户补验；稳定版更新入口只登记归 v0.1.10；TS-D21 严格异机离线字体注入保持如实登记；`nativeDialogVerified=false` 如实保留。

## v0.1.5 推进中（基础编辑体验收口 + 中文文件集中维护；发版收口待步骤 5）

- **步骤 0（已完成，提交 `33f9239`）**：开工实测与前置核账归档 `docs/reports/v0.1.5-step0.md`，任务书原文入库 `docs/prompts/v0.1.5.md`（逐字节一致）。
- **步骤 1（已完成，单独提交 `edabcad`）**：五个中文活文件集中维护（`README.md`、`CHANGELOG.md`、`docs/roadmap.md`、`docs/naming.md`、Release notes 摘要）；`docs/naming.md` 建立中文术语表与口径规则；中文维护门禁断言并入既有 `contracts.repo-truth` 阶段。
- **步骤 2 / 阶段一（已完成，提交 `e7eba60`）**：白名单批准回填——导航窗格（大纲）/ 页面缩略图 / 标准键盘快捷键 / 富错误诊断由「隔离」批准启用（原子 21 → 25，14 启用），全部复用底座零件、不新写等价实现；「视图」选项卡显示分组落地导航窗格开关与大纲 / 缩略图切换；Legacy Audit 扩展到 49 行；阶段一门禁断言并入既有 8 阶段。
- **步骤 3 / 阶段二（已完成，提交 `0b4b388`）**：复制粘贴保格式（剪贴板组 29 → 33 控件，自有源语法补丁 / 外部纯文本转义降级）；查找替换（Ctrl+F / Ctrl+H，替换落语法补丁，正则 / 全字匹配入不能实现清单）；撤销栈显式化（`canUndo` / `canRedo` 按钮态回显，重做确定、保存不清栈）；导出体验收口（导出槽位点亮 → 既有对话框，快速导出自动序号不静默覆盖，文案中文化）；原子 25 → 28（17 启用）；Legacy Audit 56 行；阶段二四项闭环并入 E2E。
- **步骤 4（已完成，本次提交）**：文档与台账同步（`capability-map.md`、`word-feature-coverage.md`、`backstage-slots.md`、`feature-atoms.md`、`ui-atoms.md`、`verify-guide.md`、`tech-debt.md`、`DESIGN.md`、`NOTICE.md`、`CHANGELOG.md`、`README.md`、`docs/roadmap.md`）。
- **步骤 5（待推进）**：最终回归与统一发版 v0.1.5（版本号同步、单 exe + 两枚签名、进程级冒烟、`npm run verify:all` 8 阶段全量回归、push + Release + `latest.json` 资产通道、终报 `docs/reports/v0.1.5-final.md`）。
- **v0.1.5 还欠什么**：O1–O14 人工验收待用户补验；`docs/word-feature-coverage.md` §3 待拍板项保持「待用户拍板」（导航窗格已落地，大纲拖拽 / 窗口拆分与同步滚动保持待拍板），「表设计 / 表布局」保持待确认；TS-D21 保持如实；`nativeDialogVerified=false` 如实保留。

## 后续版本顺序（固定，不跳号合并；本轮推进表保持不变）

### v0.1.5 — 基础编辑体验收口 + 中文文件集中维护

- 撤销重做、中文输入、选区边界、编译出错降级与按钮态回显端到端回归；收敛源码入口为「高级 / 需要时」。
- 中文文件集中维护：`README.md`、`CHANGELOG.md`、`docs/roadmap.md`、`docs/naming.md`、Release notes 摘要；不做每轮双语同步。

### v0.1.6 — 质量审计轮（高级模型、非轻量档）

- **审功能（规划兑现度）**：对照 `docs/prompts/` 历轮原文 + roadmap + capability-map + backstage-slots + word-exclusions + README §1/§8，逐版兑现表；缺口只登记归属轮次，不在审计轮补功能。
- **审代码（冲突、可能报错、屎山）**：重复实现、两套并行状态、死代码/僵尸分支、魔法系数、超长函数、绕过门禁的补丁、临时兜底转正、注释与实现不符；风险当场修复 + 门禁加固。
- 另含「注册清单 vs 白名单 × 全挂载点一致性」长期核验；审计报告归档 `docs/reports/`。

### v0.1.7 — docx 双向转换

- 导入 `.docx` → Typst 源码（结构映射报告与丢失清单）；导出 `.docx` 仅作交换格式，不作为编辑格式；与 Word / WPS 的真实打开验证为人工项（`nativeDialogVerified=false`）。

### v0.1.8 — Typst 升 0.15 + `quillmark-docx`

- 升级 Typst 编译器与 `quillmark-docx` 转换链；不破坏 Typst 语法唯一真源。

### v0.1.9 — 审阅重做

- 审阅 / 修订 / 批注（`state` 只存审阅数据与锚点，不存第二份文档模型）；Word 式逐字符内联渲染永久排除。

### v0.1.10 — 办公收尾层

- 稳定版后的「检查更新」入口与官网下载链接（现仅登记于 `docs/backstage-slots.md`，入口已预留 / 实现方案待逐条确认）。

### v0.2.0 起 — 特色波次（**入口已预留 / 实现方案待逐条确认**）

- 字体嵌入设置页 → 字体嵌入内核 → `.typstyle` + 中文模板 → 版本历史/Git → 数学理科 → 安装器美化/插件机制/1.0；保护/检查/修订归 v0.1.8 之后复核；表格设计层/进表上下文选项卡待方案确认。
- 逐条确认前不得标为「已批准」，也不得把特色实现塞入 v0.1.x 常规轮。

> 固定台账口径：每轮汇报「本轮推进了什么 / 还欠什么」；旧项目 `typdoc` 的阶段号、阶段名与债务编号不复用。

### v0.1.6 步骤 3 收口后的队列复核

- 本轮真实点亮率 57 / 105 = 54.3%，未达 80% 目标；差额不是「没做完」，而是 Word 基础功能里有 37 条按硬定义本身不产生语法补丁、11 条未点亮且逐条有原因。
- v0.1.7 起队列**暂挂**，等待用户就以下三项拍板后再重排：①清除格式是否允许自写纯函数拆包；②符号面板是否允许改走唯一补丁通路；③视图 / 缩放 / 状态栏这类呈现型基础功能是否单列口径（它们永远不产生语法补丁）。
- 未拍板前不擅自实现、不改分母、不把呈现型动作算进点亮率。
