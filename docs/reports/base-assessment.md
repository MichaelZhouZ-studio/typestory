# TypeStory v0.1.0 A0 四问核实报告

> 范围：v0.1.0「底座定型轮」P0-1。**先核实再写实现**：本报告的所有结论都给出可复核的证据（源码文件与行号、实测输出或公开来源），不把推测写成结论；未实测项显式标出。
>
> 基线：Tylina `v0.15.2`（tag `v0.15.2`，commit `f72db2176f5daceffe1ff97bf43386640282aaee`，MIT）源码已引入本仓库；typkit / `typst-pack` 格式参考研究快照 commit `d6095bfaa4364d93e211db817870bf989ae1e075`；TypeStory 最小运行骨架与端到端门禁见 `docs/verify-guide.md` 与 `e2e-artifacts/latest/result.json`。

## 0. 结论摘要

| 问题 | 结论 | 是否触发再止损判定线 |
|---|---|---|
| 1. 审阅 / 修订 / 批注 / 撤销栈 | 撤销栈直接复用 Tylina 现有 canonical source + Monaco undo service；审阅 / 修订 / 批注以"sidecar 存 source range/哈希 + 语法补丁提案"落脚，**不需要第二份富文本文档模型** | 否 |
| 2. 单文件容器与私有元数据 | `.typk` 是单文件 ZIP 容器，**可以**在用户不可见的单文件内承载私有 sidecar：推荐把 sidecar 作为标准项目文件（`project/...`，在 `[[files]]` 声明）随包携带；`[metadata]` 不能作为唯一载体（标准重编码会丢）。单文件 → 临时工作区 → 写回同一文件的生命周期在 Tylina 之上可实现，且与 `.docx` 同构 | 否 |
| 3. 不暴露源码的边界 | Tylina 本身就是 document-first；Source 不是独立产品模式，而是 Split 左栏 / Source Lens / Preamble。TypeStory 薄层可以保持 Document 为默认，把 Split / 全局源码降为"高级 / 需要时"入口，同时保留 Source Lens / Preamble 的精细控制 | 否 |
| 4. 底座成熟度与二开成本 | Tylina v0.15.2 在真实 Electron 43 打包进程中编译、点选改字、写回语法补丁、重编译、出错降级、主题、单实例全部实测通过；**薄层二开明确短于从零自研**（本轮 A0 + 骨架 + 门禁 + 发版在单轮内完成，从零自研至少需要先重造编译适配、编辑面、历史栈、打包） | 否 |

**再止损判定线是否触发：未触发。** 四问中没有任何一项结论表明"必须退回自建文档模型"或"编译结果无法稳定映射回语法 span"：本轮已实测从真实渲染页面点选 → 单字符 `Q` 语法补丁（磁盘字节 +1）→ 重编译 → 编辑面文本刷新（见第 5 节）。如实说明边界：本轮端到端只覆盖正文文本插入，不覆盖全部结构编辑；结构编辑依赖 Tylina 既有的 Typst/Tinymist provider 与 source mapping，未发现需要证伪甲路线的证据。若后续轮次出现"编译产物无法在当前 source revision 上稳定映射回 source range，且降级到 Source Lens 也不能保住普通用户主路径"的情况，则按本判定线停止投入并重评。

---

## 1. 审阅 / 修订 / 批注 / 撤销栈

### 1.1 现有底座覆盖到哪一步

- **唯一 canonical state 是 Typst source + workspace resources**，Tylina 明确"不建立自己的 document AST、block tree、table schema、富文本 JSON 或其它 canonical 中间表示"：`docs/agents/architecture.md:7-12`、`:16-24`。Node tree 只是特定 source snapshot 的 syntax projection，不可持久化、不可独立编辑（`docs/agents/architecture.md:25-32`）。
- **撤销栈已存在且直接绑定 canonical source**：`docs/agents/architecture.md:54-61` 把 "stable Monaco text models 与同一 undo service 中可撤销的 source/resource actions" 定义为 canonical workspace 的一部分；`:77-79` 规定 undo/redo 分组沿用 pinned Monaco characterization，普通 Document/Source 输入被接受即同步推进 canonical revision，编译结果不能提交或回滚 source edit。
- **实现证据**：
  - `packages/editor/src/editor/source-repository/monaco-undo-adapter.ts:62` `export class MonacoUndoAdapter`，`:152-153` 用 `applyMonacoHistorySnapshot(model, before/after, 'undo'|'redo')` 执行快照恢复，`:244` `model.pushStackElement()` 收口 undo 分组。
  - `packages/editor/src/editor/source-repository/monaco-document-history.ts:137` `shouldPushStackElementBetween(...)` 决定哪些连续操作合并，`:61-63` 等按分组 push。
  - `packages/editor/src/editor/source-repository/workspace-source-repository.ts:98` `export class WorkspaceSourceRepository`；`:879` 在 composition 活跃期间拒绝直接改 canonical source（`Cannot mutate canonical source during an active composition`），保护输入/组字边界。
- **Document 编辑契约**：`docs/agents/document-editing-model.md:22-30` 定义 committed source / transient draft / successful preview / history 四条边界；`:31-32` 折叠文本输入一旦接受即写 canonical source/history，**编译失败不回滚**；`:61-63` 删除与替换先对 candidate workspace 做不更新 preview 的 draft compile，失败保留原 source 并进入 Source Lens；`:74-75` transient draft 可实时编译预览但不自动进入 history，Lens/Preamble 只有成功 finish 才写 source。
- **编译失败保留最近成功预览**：`docs/agents/architecture.md:81-89` 定义 Successful artifact（最近一次成功编译、增量 SVG DOM、range query context）并在编译失败时保留最近成功 artifact；`docs/agents/product-design.md:62-63` 要求文件短暂缺失时保留当前文档与最后成功预览。本轮端到端实测：注入 `#let bad = (` 后 `compileStatus=failed`、诊断出现、页面 `pageCount=1` / `foreignObjectCount=3` 仍在、`Z` 键仍被接受；`Escape` 后恢复成功（`e2e-artifacts/latest/result.json` → `checks.compileError`、`checks.recoveryAfterError`）。

### 1.2 缺口

- 没有 Word 式**审阅 / 修订 / 批注** UI 或数据：全仓检索 `track changes / trackChanges / reviewComment` 只命中 node_modules 类型声明，无产品实现（`NOTICE.md` 许可边界也排除了 GPL/AGPL 项目）。`docs/capability-map.md` 中"审阅 / 批注 / 修订"只有占位。
- 底座没有"审阅 sidecar"概念；Tylina 的 canonical state 不存批注/审阅状态，这正好留给 TypeStory 的 `state` 私有数据。

### 1.3 落脚方案（不引入第二份文档模型）

1. **撤销 / 重做**：不另建栈。继续复用 Tylina 的 canonical source + Monaco undo service；TypeStory 的审阅"接受 / 拒绝"也通过 source repository 的原子 source edit 事务进入同一 undo 历史，因此一次接受修订可被普通 `Ctrl/Cmd+Z` 撤销，不产生第二套历史。
2. **批注**：sidecar 只存 `{ id, anchor: { file, startOffset, endOffset, sourceRevision, quoteHash }, body, author, createdAt, resolved }`。锚点是 source 偏移 + 源片段哈希；source 改变导致哈希不匹配时标"锚点漂移 / 待重定位"，由 Typst/Tinymist source mapping 辅助就近重锚（或让用户确认），**绝不保存渲染 HTML 快照作为模型**。`state` 数据只存审阅/批注/偏好，不存文档内容快照。
3. **修订 / 修订模式**：每条修订是 sidecar 中的 `{ from, to, replacement, originalHash, state: pending|accepted|rejected }`，本质是一个待执行的**语法补丁提案**。接受 = 通过 source repository 把补丁写入 `.typ` 并进入同一 history；拒绝 = 丢弃提案。编辑面只把锚点叠加在真实编译结果上做高亮/气泡，不替换编译结果。
4. **Word 式修订的逐字符内联渲染、作者颜色、时间线**：不追求等价（写入 `docs/word-reference.md` 不能实现清单预登记），因为 Typst 编译结果不携带 revision metadata；若要等价只能改编译链路或引入第二渲染模型，违反真源规则。

### 1.4 是否必须引入第二模型 / 再止损触发条件

- v0.1.x–v0.2.0 登记的批注与补丁提案式修订**不需要**第二份富文本模型。
- 触发再评估的条件（写入本报告）：若产品坚持"批注必须像 Word 一样按渲染后字符逐字吸附、且源码被任意重新排版后仍零误差保留"，而 Typst/Tinymist 的 source mapping 在目标结构上证明无法稳定映射回 source span——届时先降级（锚点定位到源码块 / Lens），**若降级也无法保住普通用户主路径，则判定甲路线证伪，停止投入第二轮，只交报告不继续开发**。当前未触发。

---

## 2. 单文件容器与私有元数据（含"对标 Word 单文件"可行性）

### 2.1 `.typk` 格式事实（可核验）

来源：typkit 格式规范 `docs/reference/pack-format.md`（研究快照 commit `d6095bfaa4364d93e211db817870bf989ae1e075`；仓库 `sagikazarmark/typkit`）与源码 `crates/typst-pack/src/{pack.rs,manifest.rs,archive.rs}`：

- **ZIP 容器布局**（`pack-format.md:10-17`）：
  - `typst-pack.toml` — manifest
  - `project/<path>` — 每个项目文件，根相对路径
  - `packages/<ns>/<name>/<version>/<path>` — 内嵌包文件
  - `fonts/<hex digest>.<ext>` — 内嵌字体容器
- **格式版本**：`manifest.rs:20-22` `FORMAT_VERSION: i64 = 2`，不兼容变更才升版本，**未知键被忽略**（`manifest.rs:26-27`："Unknown keys are ignored so that newer producers can add compatible fields"）。
- **manifest 字段**（`manifest.rs:30-48`）：`format-version`、`typst-version`、`generator`、`entrypoint`、`files`、`packages`、`fonts`、`metadata`。
- **`[metadata]` 结构**（`pack.rs:57-70`）：`Metadata { name: Option<String>, description: Option<String>, authors: Vec<String> }`，**没有 `deny_unknown_fields`**，标注为 "Optional descriptive metadata ... excluded from its identity"。
- **身份与元数据**：`pack-format.md:89-91` 声明 Pack identity 只覆盖 entrypoint、项目文件、packages、font containers；`Metadata`、信息性字段、成员顺序、压缩方式、ZIP 细节全部排除在 identity 之外。
- **未声明 ZIP 成员被拒绝**：`archive.rs:179-180` 存在错误 `Archive member {name:?} is not declared by the manifest`；`pack-format.md:54-59` 规定 `[[files]]` 列出每个项目文件，`[[packages]]` / `[[fonts]]` 列出每个依赖。即：**不能在 ZIP 里偷偷多塞一个未声明的 sidecar 成员**。
- **字体与包随文件携带**：`packages` 每个条目有 `spec`（如 `@preview/cetz:0.3.4`）、`digest`、`embedded: bool`；`fonts` 每个条目有 `digest`、`embedded: bool`、`faces`（`pack-format.md:33-47`、`:54-59`）。`embedded = true` 时对应字节存放在 `packages/...` 与 `fonts/...`；因此换机器编译不必依赖本机同名包版本或系统字体（前提：v0.1.3 实现把内嵌字体与包注入编译输入，而不是只读本机缓存）。

### 2.2 私有元数据 / sidecar 是否允许扩展？结论与组合方案

**结论：**
- 标准 manifest 的**未知键会被读取器忽略**，所以把 sidecar 放在 `[metadata.typestory]` 里不会破坏标准读取；但 `Metadata` 是强类型结构，**标准 typkit 重编码只写 name/description/authors，未知子表会被静默丢弃**（`pack.rs:57-70` + `manifest.rs:30-48`）。
- **额外未声明的 ZIP 成员会被拒绝**（`archive.rs:179-180`），所以不能采用"多塞一个 sidecar 成员"的非标准做法。
- **推荐组合方案（单文件内标准载体，不丢数据）**：把 sidecar 作为**标准项目文件**放在 `project/.typestory/state.json`（或任何根相对安全路径），并在 manifest 的 `[[files]]` 中登记路径 + SHA-256 digest。它满足：
  1. 单文件：仍是同一个 `.typk`，没有"文档 + 另一个 sidecar 文件"的显式交付；
  2. 标准兼容：`[[files]]` 是规范定义的字段，任何第三方 typkit 重编码/解包都会原样保留（path 合法、digest 匹配）；
  3. 不进入 Typst 编译语义：Typst 只编译 `entrypoint` 与 `import` 引用的文件，额外工程文件只是 workspace 资源；打开时把 sidecar 识别为 TypeStory 私有状态、不作为正文渲染；
  4. 可检错：`[[files]]` 的 digest 校验由容器读取器统一执行，丢文件 / 改内容会暴露。
- **可选镜像**：可同时在 `[metadata.typestory]` 写一份摘要（文档标题、版本、审阅统计）方便人类可读；但**不把 `[metadata]` 当作唯一载体**。若读取时 `project/.typestory/state.json` 不存在，则视为"无审阅状态"而不是崩溃；若 metadata 有残留而文件无，记录到诊断但不凭空恢复正文。

### 2.3 单文件 → 内部临时工作区 → 写回同一单文件：生命周期论证

对标 `.docx`：Word 打开 `.docx` 时内部解压到临时目录，用户永远只见一个文件。TypeStory 在 Tylina 之上同构实现（v0.1.3 落地，本轮只给方案）：

1. **打开**：用户双击 / 打开一个 `.typk` → 主进程创建系统临时目录（如 `%TEMP%/typestory/open-<random>/`，不放在用户可见项目目录）→ 解包 `project/*`、内嵌 `packages/*`、`fonts/*` 到临时目录 → 依据 manifest 的 `entrypoint`（通常 `main.typ`）在临时目录启动 Tylina workspace / Tinymist 编译。**普通用户界面不展示临时目录路径，不提供目录选择器作为默认打开方式**。Tylina 内部仍以目录型 workspace 工作（相当于 Word 的临时解压目录），这是允许的内部实现。
2. **编辑**：文档编辑面继续只改临时工作区中的 `.typ` 源码（Typst 语法唯一真源）；审阅/批注/偏好写临时工作区里的 `.typestory/state.json`（`state` 只存审阅/批注/偏好）。
3. **保存**：把临时工作区中 `project/` 的文件、`packages/`（保持内嵌或按策略重打包）、`fonts/`、`.typestory/state.json` 按 `typst-pack` 格式重打包 → 先写同目录临时文件（`<name>.typk.tmp-<rand>`）→ `fsync` / 关闭 → 原子重命名覆盖原 `.typk`。任何时刻磁盘上只有一个用户可见 `.typk`；打包失败不破坏原文件。
4. **另存为**：写到用户新选的一个 `.typk` 路径，不产生文件夹。
5. **字体与包不换机器走样**：打开时优先把 `fonts/*` 解到临时目录的私有字体目录（或以 `--font-path` 等 Tinymist 实际支持路径传入；v0.1.3 先核实 Tinymist LSP/compile 参数，不改 Tylina 字体通路语义），把 `packages/*` 还原到临时 workspace 的包缓存；`embedded = true` 的条目保证不依赖目标机器系统字体/在线包版本。manifest 同时记录 `typst-version`，若本机 Typst 版本与文档固定版本不一致，**不静默降级编译**：提示版本差异或要求用户确认。
6. **未保存 / 崩溃恢复**：可把临时工作区索引写到应用用户数据目录（不暴露给普通用户），下次启动提示恢复；不得把临时目录变成"文件夹交付"。
7. **门禁（v0.1.3）**：真实 `.typk` 夹具（含内嵌字体 + 内嵌包 + sidecar）做"打开 → 编辑 → 保存 → 重开"round-trip；断言磁盘上目标目录只多/只改那一个 `.typk`，无额外文件夹/文件；断言临时目录路径不出现在普通用户可见的窗口标题、Backstage 或对话框默认路径。

### 2.4 可行性结论

对标 `.docx` 的"一个可双击、可编辑、可保存回同一文件的单文件"在 Tylina 之上**可行**：`.typk` 已是 ZIP + manifest + 内嵌源码/包/字体；sidecar 通过标准 `[[files]]` 项目文件承载，既不破坏标准格式，也不产生第二个用户可见文件。本轮**只核实方案，不实现**；`.typk` 双击打开、临时工作区、保存回写均在 v0.1.3 落地，且已写入 `docs/naming.md`、`docs/roadmap.md`、`README.md` §2 与 `docs/capability-map.md` 的红线条目。

---

## 3. 不暴露源码的边界

### 3.1 底座实际形态

- Tylina 定位明确是 "Typora-like ... 用户主要面对排版后的文档 ... 需要理解或修改复杂源码时，再自然进入 Split 或 source lens"，信条第一条即 "document-first，而不是 IDE-first"、"source-backed，不维护第二份富文本模型"：`docs/agents/product-design.md:7`、`:11-13`。
- 产品表面只有两个主要视图：**Document**（默认写作面）与 **Split**（左 Monaco Source + 右 Document）；且 "Source 不是单独的产品模式。源码编辑是 Split 左侧、source lens、文件开头的 Preamble Area 等明确 editing surface"（`docs/agents/product-design.md:238-244`）。
- Document-only 与 Split 右侧共享同一套点击/输入/IME/方向键/selection/lens/错误/滚动行为，Split 只加 Source 面板（`:246`）。
- **自然可达性**（`docs/agents/product-design.md:248-270`）：能在 Document 直接完成就在 Document 改；可见结构显示 selection，Enter / 双击通过 activation 打开局部 Source Lens；不可见源码才开 Lens；范围太长/跨文件/自由源码操作才进 Split。Preamble（前导源码区）有显式入口 `显示 → 显示/隐藏前导源码区`、`Cmd/Ctrl+P`（`:271-278`），编辑期间持续编译完整 draft 并保留最近成功版本，失败版本自动丢弃。
- 源码编辑在 Tylina 中是**精细控制能力**：`docs/agents/document-editing-model.md:71-75` 规定 Source/Preamble/Lens 自由源码编辑不套用 Document command gate，但只有成功 finish 才写 source；`docs/agents/architecture.md:41-48` 规定 Lens/Document marker 提交前统一请求 Typst-aware source edit plan，由 provider 生成边界与 replacement，未支持的可视化 surface 不表示 source 不受支持。

### 3.2 与"普通用户不接触源码"的张力

Tylina 默认是 Document，但原生菜单/快捷键仍把 Split、Source、Preamble 作为可见一等入口；`workspace` 侧栏、文件列表、编辑器命令面板也都带着开发者工具气质。这不符合 TypeStory 普通用户"像 Word 一样写作"的默认路径，但**不能通过删掉源码能力来调和**——那会毁掉精细控制（复杂表格、宏、公式、跨文件源码）。

### 3.3 薄层降级方案（保留精细控制）

1. **默认路径**：启动始终进入 Document；Ribbon 主路径（`开始 / 插入 / 布局 / 引用 / 审阅 / 视图`）**不放**"打开源码 / Split"按钮；Backstage 只面向单文件打开/保存（v0.1.3 起）。
2. **高级入口**：保留 `视图` / 命令面板 / 显式"高级：查看源码"入口进入 Split 或 Source；文案标"高级 / 需要时"，不放在一级写作流程；默认不显示 Split 的 Source 面板。
3. **局部自动降级到 Lens**：当结构编辑无法在 Document 安全完成时，仍由 Tylina 既有机制在选区旁弹 Source Lens（局部源码浮窗），用户只看到相关片段，而不是整份源码；本轮端到端已观察输入 `#let bad = (` 时弹出 Lens（含应用 ✓ / 取消 ×），`Escape` 取消后回 Document。
4. **Preamble 与 Lens 保留**：不删除、不改语义，继续作为"不可见源码"的精细编辑面；后续可把入口收进"高级"菜单但保留快捷键与 provider 行为。
5. **不破坏底座**：不替换编辑面为 HTML/CSS 近似层、不改 Tylina 编译/字体通路、不要求用户学 Typst 才能点选改字。普通用户在 Document 中改字仍落成 Typst 语法补丁（本轮实测单字符 `Q` 补丁）。
6. **v0.1.0 落地边界（诚实说明）**：本轮只做了 Ribbon 外壳（无源码按钮）与文档声明；Tylina 原有原生菜单/快捷键仍在，源码入口**尚未**完全降级为"高级 / 需要时"，该债务登记为 `docs/tech-debt.md` TS-D04，计划 v0.1.1 收敛。这不是甲路线问题，是薄层 UI 工作项。

### 3.4 结论

Tylina 的 Document-first 形态与 TypeStory 口径一致，Source 作为一等入口是可通过薄层导航重排的**入口问题**而非模型问题；保留 Source Lens / Preamble / Split 作为进阶能力，不破坏精细控制。不触发再止损。

---

## 4. 底座成熟度与二开成本

### 4.1 实际版本与栈（核实值）

| 项 | 实测值 | 证据 |
|---|---|---|
| Tylina 底座 | v0.15.2，commit `f72db2176f5daceffe1ff97bf43386640282aaee`（2026-09-18） | 研究 clone `git describe --tags` = `v0.15.2`；仓库 `NOTICE.md`；`third_party/tylina/LICENSE`（MIT，OrangeX4 与 Tylina contributors） |
| 桌面壳 | Electron 43.0.0 + electron-vite 5 / Vite 7 | `apps/desktop/package.json`；打包日志 `electron=43.0.0` |
| UI | React 19.2.7、TypeScript 6.0.x、@tabler/icons-react 3.x、Monaco 0.55.1 | `apps/desktop/package.json` / `packages/editor/package.json` |
| 文档引擎 | Typst 0.15.1（Tylina 锁定的 tinymist 分支）+ Tinymist `c507e9bc90c668bc53fb973bf011aee291630102` | `Cargo.lock` `typst 0.15.1`；`artifacts/native/tinymist-revision.txt`；`tinymist.exe --version` 输出 `Commit SHA: c507e9b...` |
| 原生运行时 | `tylina-tinymist.exe` 45,940,736 字节、`tinymist.exe` 63,124,480 字节 | `artifacts/native/` 实测；来源 Tylina v0.15.2 官方 Windows x64 发行包 |
| 许可 | Tylina MIT；Typst/Tinymist Apache-2.0；typkit MIT/Apache-2.0 | `NOTICE.md`、`third_party/tylina/LICENSE`、`third_party/tinymist/LICENSE` |
| 上游标签 LICENSE 说明 | tag `v0.15.2` 根目录未带 `LICENSE`；MIT 全文取自上游 `origin/main:LICENSE` | 研究 clone 核查；已复制到 `third_party/tylina/LICENSE` 并在 `NOTICE.md` 说明 |
| 上游发行包 contents | `resources/runtime/` 仅 `tinymist.exe`、`tylina-tinymist.exe`、`tinymist-revision.txt`，无 `licenses/` 目录 | 解包核查；`NOTICE.md` 已按事实修正，不声称存在上游未提供的目录 |

> 注：prompt 中提到的 `docs/PRODUCT_DESIGN.md` 在上游 v0.15.2 实际对应 `docs/agents/product-design.md`（另有 `docs/agents/architecture.md`、`document-editing-model.md` 等）；本报告按实际路径引用。

### 4.2 实测稳定性（v0.1.0 端到端）

运行命令：`node apps/desktop/tests/typestory/electron-runtime-e2e.mjs`（打包后的 `release/win-unpacked/TypeStory.exe`，非 dev server）。结果文件 `e2e-artifacts/latest/result.json`（一次性留证，不入库），关键输出：

- `ok: true`，总耗时约 5.0 s（单实例全程）。
- 启动/打开夹具 `launchMs: 421`；`compileStatus=success`，真实 SVG 页面渲染：`svgCount=1`、`pageCount=1`、`foreignObjectCount=3`、`svgTextLength=43`。
- 点选改字：页面坐标点击 → `document-input-bridge` 获焦 → 输入 `Q` → 磁盘补丁观察 `syntaxPatchMs: 568`；补丁为**单字符插入** `char: "Q"`、`offset: 104`、`fileBytesDelta: 1`；随后重编译刷新 `recompileRefreshMs: 4`（从观察到文件变更到渲染含新行并 `success`，总改字链路 < 1 s）。
- 主题：`dark` 生效，`body` 背景 `rgb(23, 25, 29)`；`light` 生效；`system` 按 `prefers-color-scheme` 解析（本机 `false` → `light`）。
- 编译出错降级：输入 `#let bad = (` → `status=failed`、诊断含 `failed to compile`、`pageCount=1`、`foreignObjectCount=3`、预览仍显示改后正文、`Z` 输入被 Lens 接受；`Escape` 恢复 `success`；恢复后再次点选输入 `W` 成功写出单字符插入补丁。
- 单实例：同 user-data 启动第二个 `TypeStory.exe second.typ` → 第二进程约 359 ms 内以 code 0 退出；首个窗口标题变为 `second.typ - TypeStory`，渲染 `Second Story`，窗口数保持 1。
- 无文件冷启动（`coldstart-smoke.mjs`）：1 个窗口，窗口标题与 `document.title` 均为 `TypeStory`，外壳 7 个选项卡、0 功能按钮。

补充观察（如实记录）：
- 点击渲染正文时，同一点击位置在两次运行中落点可为 `TypeSto|ry` 或 `Type|Story` 附近（真实 caret 命中 + 字体度量），因此 E2E 用"前后缀最小插入"而非硬编码插入位置；此点为测试脆弱性登记 TS-D10。
- 无文件冷启动启动到标题约 0.4–0.8 s（冷启动冒烟实测），首次带文件 launch 约 0.4 s（已有用户数据缓存时）；不含首次解压/系统缓存冷启动。不同机器可能不同，不作为性能承诺。

### 4.3 增量渲染与编译出错仍可编辑的落地深度

- 设计契约完整：`docs/agents/document-editing-model.md` 全篇规定 committed source / transient draft / successful preview / history，编译失败不回滚 canonical（`:31-32`）、保留最近成功预览、增量 SVG 与 source mapping 绑定 revision/generation（`docs/agents/architecture.md:11`、`:81-89`）。
- 实现基于真实 Typst/Tinymist 编译 + 增量 SVG DOM + foreignObject 文本层；本轮实测编辑后渲染确实更新，错误时页面保留且输入仍被接收（见 4.2）。
- 不维护第二模型是底座硬不变量（`docs/agents/architecture.md:16-17`），不是 TypeStory 自己发明的。

### 4.4 Windows 打包与分发路径

- 官方脚本：`pnpm --filter @tylina/desktop build`（tsc 类型检查 + electron-vite 构建）→ electron-builder 26.15.3，Windows NSIS 目标，`electron-builder.yml` 指定 `appId: studio.michaelzhou.typestory`、`productName: TypeStory`、`executableName: TypeStory`、`npmRebuild: false`、`compression: maximum`。
- 本轮实际走通：`electron-builder --dir` 生成 `release/win-unpacked/TypeStory.exe`（解包目录约 581 MB，含原生运行时）→ 端到端直接跑该 exe；NSIS 安装包 `TypeStory-0.1.0-win-x64.exe` 由 `electron-builder --win` 生成（见最终发版记录/Release）。
- 原生运行时准备：`scripts/prepare-tinymist-lsp.mjs` 识别缓存的 `artifacts/native/` 身份（`tinymist-revision.txt` 与 `vendor/tinymist` 匹配）时不再重新构建 Rust；本轮因磁盘与时间未从 Rust 源码重编，二进制取自官方发行包（TS-D08 已登记）。
- 更新分发：GitHub Release 资产通道 `latest.json` + 安装包 + 两枚 `.sig`；镜像 `https://ghproxy.net/` 仅代理 release 资产/清单 JSON。

### 4.5 有没有其它宽松许可可借实现

- 研究过的同类项目：`flatflax/typst-editor`（GPL-3.0）、`Texpile`（AGPL-3.0）、`PPTist`（AGPL-3.0）、`Explosion-Scratch/typst-wysiwyg`（无 LICENSE）、`Typewave for Typst`（商业）——**均不引入、不复制代码/资产**，只登记排除（见 `NOTICE.md`）。无 LICENSE 项目默认保留全部权利，只可读思路。
- 宽松许可可用积木：Tylina（MIT）、typkit/`typst-pack`（MIT/Apache-2.0）、Typst/Tinymist（Apache-2.0）、Electron/React/Monaco 等（MIT）。其中 Tylina 是最成熟、许可最清晰的整底座，`typst-pack` 补足单文件容器，不需要再找受限实现。

### 4.6 重写期轮数估计

以本仓库实际进度为基线（2027-01-01 单轮内完成 A0 + 薄层骨架 + 门禁 + 文档 + 安装包/签名/Release 资产；尚未完成 NSIS 打包和 Release 上传前的估计不写死；最终见报告）：

- 若走"薄层二开 Tylina"：v0.1.1 按钮化 1 轮；v0.1.3 `.typk` 生命周期 1 轮（含 sidecar/内嵌字体包/round-trip 门禁）；v0.1.4 交集与不能实现清单 1 轮；v0.1.6 docx 双向 1–2 轮（转换桥复杂度高）。特色波次每项 1–2 轮，逐条确认。
- 若从零自研：仅"Electron 壳 + Typst/Tinymist 编译集成 + source-backed Document 编辑面（点击/输入/IME/选区/结构编辑/source lens/undo）+ 增量 SVG 渲染 + 打包 + 门禁"就至少 8–12 轮等价工作量，且每轮都要踩 Tylina 已经踩过的 caret/range mapping 坑（本轮端到端一次通过背后是底座已解决这些）。

### 4.7 "薄层二开是否比从零自研更短"——明确回答

**是，明确更短。** 依据不是口号：

1. Tylina 已经实现且本轮实证可用的能力：Document-first 真实编译页编辑、canonical source + Monaco undo、编译错误保留预览、主题、单实例、Windows 打包。这些在从零自研中都是高难核心。
2. 本轮 TypeStory 自有新增代码只是薄层：Ribbon/Backstage 外壳（约 170 行 TSX + CSS）、版本/标题/更新端点改造、门禁脚本、文档；核心编译与编辑能力零重写。
3. 成本与许可可控：MIT 底座 + Apache-2.0 运行时 + MIT/Apache typkit，无 GPL/AGPL/无 LICENSE 代码。
4. 风险已登记且可隔离：Tylina 上游版本可锁定在 v0.15.2，薄层修改集中在自有目录/小 patch，不把 Tylina 内部改名或重写作为本阶段目标。

---

## 5. 薄层二开 vs 从零自研（对照表）

| 维度 | 薄层二开 Tylina v0.15.2 | 从零自研 | 本轮证据 |
|---|---|---|---|
| 首个可运行骨架周期 | 本轮单轮内：骨架 + E2E 通过 | 估 8–12 轮起 | E2E `ok:true` 约 5 s 全程；`package` 目录已可运行 |
| 真排版页直接编辑 | 底座已有，本轮直接验证 | 需自研点击→source range 映射、caret、IME、selection | 点选输入 `Q` 成功写出单字符补丁 |
| 唯一真源 | 源码设计不变量 + Monaco undo | 需自建整套 canonical/history 模型 | `docs/agents/architecture.md:7-24`、undo adapter 源码 |
| 增量渲染与错误降级 | 底座已有 | 需重造增量 SVG 与错误保留 | 错误时 `pageCount=1`/`foreignObjectCount=3` 保持 |
| 单文件 `.typk` | 通过 typkit 规范 + Tylina 目录工作区内部化 | 仍需自建，省不掉 | 本报告 §2 方案 |
| 许可风险 | MIT 底座，NOTICE 已落 | 自研代码可全自有，但依赖 Typst/Tinymist 仍需 Apache 合规 | `NOTICE.md`、`third_party/*` |
| 上游依赖风险 | 需跟随/锁定 Tylina，登记 TS-D08/D11 | 无上游耦合，但所有坑自己填 | 技术债台账 |
| 特色功能（审查/批注/修订） | 仍需薄层自建 sidecar + 补丁提案 | 同样需自建，且还有文档模型先要造 | 本报告 §1 |
| 结论 | **更短，选择薄层二开** | 不选 | — |

---

## 6. 合规与边界核实（A0 期间的额外发现）

- **Tylina v0.15.2 tag 根目录缺少 LICENSE 文件**：已从上游 `origin/main:LICENSE` 复制 MIT 全文到 `third_party/tylina/LICENSE`，copyright 为 `2026 OrangeX4 and Tylina contributors`，并在 `NOTICE.md` 记录来源与补充原因（TS-D09）。
- **官方 Windows 发行包未附 `licenses/` 目录**：`NOTICE.md` 原先声称的 `resources/runtime/licenses/`、`LICENSE-tinymist` 不存在，已按实测改为显式留存 `third_party/tinymist/LICENSE`（与 `vendor/tinymist/LICENSE` 字节一致，SHA-256 `C85915ED...`）与 Electron 的 `LICENSE.electron.txt` / `LICENSES.chromium.html`（随 `win-unpacked/` 保留）。
- **更新端点**：已把 `APPLICATION_UPDATE_MANIFEST_URL` 与主进程 service / renderer normalize 校验全部改为 `https://github.com/MichaelZhouZ-studio/typestory/releases/...`，不指向 Tylina 官网或分支文件；`latest.json` 同时携带 Tylina 更新器需要的 `schemaVersion/channel/downloadUrl/releaseNotesUrl/highlights` 与发布清单字段 `version/pub_date/platforms`（单元测试锁定，见 `scripts/typestory/release-manifest.test.mjs`）。
- **无受限许可代码**：`docs/reports/base-assessment.md`、`NOTICE.md` 与 `docs/capability-map.md` 明确排除 `flatflax/typst-editor`、`Texpile`、`PPTist`、`Explosion-Scratch/typst-wysiwyg`、`Typewave for Typst`；这些项目未进入依赖或源码。

## 7. 未验证与残余风险（不写成结论）

- 本轮端到端只验证**正文文本**的页面点选改字；表格、数学、列表、跨文件结构编辑未在 TypeStory 端到端覆盖（依赖 Tylina 既有 provider，契约见上游文档，但本轮未逐项实测）。
- 导出 PDF/PNG/SVG 的原生对话框未自动化（`nativeDialogVerified=false`）；只验证底座导出能力/菜单入口与 API 存在，不声称自动导出已实测。
- `.typk` 全生命周期、sidecar 保留、内嵌字体/包还原、临时目录不可见均为**方案**，v0.1.3 实现前不声称可用。
- 真实 Word/WPS 打开 `.docx`、NSIS 安装向导点击、安装后首次运行均为人工验收项。
- Windows ARM64 / macOS / Linux 未打包装配。
- 研究快照 `typkit` commit 为本地浅 clone 结果（`d6095bf...`），报告中的行号对应该快照；格式长期以 typkit 上游规范为准。
