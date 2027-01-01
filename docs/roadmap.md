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

## v0.1.3 已完成（阶段一 + 阶段二均已提交；本地发版资产就绪，push/tag/Release 待代理恢复）

- **阶段一（已提交 `0638c3f`）**：`.typk` 单文件全生命周期（typst-pack v2 标准清单、SHA-256 校验、标准 `project/.typestory/state.json` sidecar、C 盘内部临时工作区、原子写回同一文件、坏文件中文诊断、双击文件关联与单实例转发、标题栏不暴露 `main.typ`）；Backstage v0.1.3 归属位置点亮（属性/位置/文件名/文件类型/保存/另存为），其余仍 `aria-disabled` 占位。
- **阶段二（已提交 `b34d5bb`）**：页面级 5 个真实控件（页边距/纸张布局/文档标题/include 源文件/多文件切换），纯函数语法变换与源码反查经同一通路；`capability-map` 能力面全集闭合定稿；源码入口层不伪装成按钮。
- **门禁**：`npm run verify:all` 8/8 全绿，含 `.typk` round-trip、页面级闭环、9 组合与 v0.1.2 全部能力回归；`nativeDialogVerified=false` 如实保留。
- **v0.1.3 还欠什么**：人工验收 M1–M12 待用户补验；`docs/word-exclusions.md` 逐图编号待补传截图（列为 v0.1.4 前置必须补齐项）；ghproxy 镜像 fetch failed 如实记录；代理恢复后收敛提交链、push main、打 tag `v0.1.3` 并创建 Release（本轮按用户指令仅本地实现，不 push/tag）。

## 后续版本顺序（固定，不跳号合并；本轮推进表保持不变）

### v0.1.4 — 功能原子化拆分 + Word 必需交集 + 不能实现清单

- 阶段一：功能原子化拆分 + 白名单回填 + 注册层单一真源（AI 对话侧栏 / 双栏残影按 P0 摘注册）；字体/字号等下拉浮层呈现层精修（学 Fluent 2 / shadcn / Radix 规范）；**前置必须补齐** `docs/word-exclusions.md` 逐图判读表。
- 阶段二：Word 必需交集 + 不能实现清单（消费逐图判读表与闭合后的 `capability-map`；XPS 与 `.doc` / `.odt` / `.dotx` / `.rtf` / `.mht` / 纯文本等逐条给「为什么不能实现」）；云端协作类按判据复核。

### v0.1.5 — 基础编辑体验收口 + 中文文件集中维护

- 撤销重做、中文输入、选区边界、编译出错降级与按钮态回显端到端回归；收敛源码入口为「高级 / 需要时」。
- 中文文件集中维护：`README.md`、`CHANGELOG.md`、`docs/roadmap.md`、`docs/naming.md`、Release notes 摘要；不做每轮双语同步。

### v0.1.6 — 质量审计轮（高级模型）

- 审功能（规划兑现度）与审代码（冲突、可能报错、屎山）两条主线；审计报告归档 `docs/reports/`。

### v0.1.7 — docx 双向转换

- 导入 `.docx` → Typst 源码（结构映射报告与丢失清单）；导出 `.docx` 仅作交换格式，不作为编辑格式；与 Word / WPS 的真实打开验证为人工项（`nativeDialogVerified=false`）。

### v0.1.8 — Typst 升 0.15 + `quillmark-docx`

- 升级 Typst 编译器与 `quillmark-docx` 转换链；不破坏 Typst 语法唯一真源。

### v0.1.9 — 审阅重做

- 审阅 / 修订 / 批注（`state` 只存审阅数据与锚点，不存第二份文档模型）。

### v0.1.10 — 办公收尾层

- 稳定版后的「检查更新」入口与官网下载链接（现仅登记）。

### v0.2.0 起 — 特色波次（**入口已预留 / 实现方案待逐条确认**）

- 字体嵌入设置页 → 字体嵌入内核 → `.typstyle` + 中文模板 → 版本历史/Git → 数学理科 → 安装器美化/插件机制/1.0；审阅线保护/检查/修订归 v0.1.8 之后复核。
- 逐条确认前不得标为「已批准」，也不得把特色实现塞入 v0.1.x 常规轮。

> 固定台账口径：每轮汇报「本轮推进了什么 / 还欠什么」；旧项目 `typdoc` 的阶段号、阶段名与债务编号不复用。
