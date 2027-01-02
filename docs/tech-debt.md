# TypeStory 技术债台账（v0.1.2）

> 本台账只记录本仓库（TypeStory）自己的债务，编号自 `TS-D` 起，不复用旧项目 `typdoc` 的技术债编号（#41–#57）。每条债务都写清影响、当前处理与计划版本；"已登记"不等于已解决。

| 编号 | 债务 | 影响 | 当前处理 | 计划版本 |
|---|---|---|---|---|
| TS-D01 | ~~Ribbon / Backstage 只有外壳，没有任何功能按钮~~ | 已在 v0.1.1 阶段二解决「开始」选项卡文本/段落类；v0.1.2 阶段一把 Backstage 摆成四页位置骨架（信息/另存为/导出/更改文件类型）并移除原生菜单栏与工作区侧栏；其余 5 个选项卡仍为占位 | 开始选项卡 29 个真实控件过按钮闭环；Backstage 位置只渲染不可交互的占位 div（有 data-owner、无 button）；结构化元素按钮归 v0.1.2 阶段二（尚未落地） | 其余分组按 v0.1.2 阶段二–v0.2.0 推进 |
| TS-D02 | `.typk` 单文件打开 / 保存 / 临时工作区生命周期未实现 | 当前仍以 Tylina 目录工作区或单 `.typ` 文件运行；普通用户单文件交付红线尚未在运行时兑现 | A0 报告给出容器与 sidecar 方案；Backstage 与 README 标注 `.typk` v0.1.3 落地；门禁无 `.typk` 用例（不假装实现） | v0.1.3 |
| TS-D03 | 审阅 / 修订 / 批注 / 审阅 sidecar 未实现 | 审阅选项卡只有占位 | A0 报告论证只存 source range/哈希与语法补丁、不建第二模型；`state` 只存审阅/批注/偏好 | v0.2.0（入口已预留，方案待逐条确认） |
| TS-D04 | 源码入口未完全降级为"高级 / 需要时" | Tylina 原生菜单/快捷键仍可直接打开 Split / Source 等高级入口；默认界面仍带底座布局 | 本轮不删除底座能力（保留精细控制），Ribbon 主路径不提供源码按钮；端到端确认默认呈现真实排版页而非源码面板 | v0.1.1 |
| TS-D05 | 应用内更新只做清单检查与链接跳转；不自动下载/执行安装包，也不在运行时自动验签 | 用户需手动从 Release 下载安装包；签名验证目前由发布脚本 / CLI 完成 | 端点已指向 Release 资产通道；`latest.json` 同时满足 Tylina 清单形状，`scripts/typestory/verify-update-endpoints.mjs` 校验直连与镜像的版本/签名；README §8 如实声明 | 后续版本再评估自动安装 |
| TS-D06 | 导出 PDF/PNG/SVG 的原生保存对话框无法自动点击 | 导出能力存在（底座），但全自动门禁不能证明保存落到指定路径 | 显式记录 `nativeDialogVerified=false`，在 README §9 与 verify-guide 列为人工项；不写"已实测" | 人工验收 + 后续可考虑可注入测试端口 |
| TS-D07 | 仅提供 Windows x64 安装包 | ARM64 / macOS / Linux 用户无法安装 | 本轮明确范围；上游打包脚本保留但未验证 | 待后续轮次 |
| TS-D08 | 原生运行时二进制来自 Tylina v0.15.2 官方 Windows 安装包解包，未在本机从 Rust 源码重编 | 二进制与 `vendor/tinymist` 提交的一致性依赖官方发行包与 `artifacts/native/tinymist-revision.txt` | `prepare-tinymist-lsp.mjs` 校验 `tinymist-revision.txt` 身份；`artifacts/native/` 不入库；`NOTICE.md` 记录来源与许可 | 视需要恢复可复现构建 |
| TS-D09 | 上游 Tylina 源码在 `v0.15.2` tag 根目录未带 `LICENSE` 文件 | 许可文本出处需要额外说明 | 从上游 `origin/main:LICENSE` 复制 MIT 全文到 `third_party/tylina/LICENSE`，版权归 OrangeX4 与 Tylina contributors；`NOTICE.md` 记录 | 保持；上游补文件后可改为引用 |
| TS-D10 | 端到端编辑用例用页面比例坐标定位正文词（`139.3/420`、`80/260`） | 夹具版式或底座分页变化时坐标会失效，属于测试脆弱点 | 夹具固定 420×260pt 页面与小字号；失败会直接报点击/补丁断言，不静默通过；后续可优先用 `window.tylina.documentIntelligence.renderedPositionsForSourceOffset` 派生坐标 | v0.1.1 门禁加固 |
| TS-D11 | 帮助文档 `resources/help/`、内部包名 `@tylina/*` 仍保留 Tylina 名称（原生应用菜单栏已在 v0.1.2 移除，`Menu.setApplicationMenu(null)`） | 产品品牌不完全统一（窗口标题、关于页、安装包已改 TypeStory） | 本轮只改产品可见主路径与版本口径；`NOTICE.md` 保留 Tylina 署名；不把内部包重命名作为本轮目标 | 后续轮次逐步收敛 |
| TS-D12 | 更新清单同时携带 Tylina 字段（`schemaVersion` 等）与发布字段（`platforms`、`pub_date`） | 两套消费者读同一文件，字段变更需同步 | 单元测试锁定 `buildLatestManifest` 输出与 `normalizeApplicationUpdateManifest` 期望形状；`updates/latest.json` 只作为 Release 资产发布 | 后续收敛为单一 schema |
| TS-D13 | `verify:all` 会触发 electron-builder 目录打包，耗时较长且需要本机已有 Electron 二进制 | 首次在新机器上跑可能因网络/Electron 下载失败而红 | 门禁分层打印阶段；`build-guard` 先检查磁盘与路径；README 写明前置 `pnpm install` 与首次构建说明；旧缓存可逆移出 C 盘 `%TEMP%` 以避开批量删除保护 | 视反馈优化缓存 |
| TS-D14 | 字体族 / 字号 / 字重 / 对齐采用 `#text(...)` / `#align(...)` 包裹，行距 / 段距 / 两端对齐插入或就地更新 `#set par(...)` | 在跨段落选区或复杂 `#set` 作用域下，包裹语义可能与 Word 的「应用到整段」不完全等价 | `preparePureSyntaxCommand` 纯函数生成补丁并经 `validateDocumentSourceCommandCandidate` 编译校验后才落盘；v0.1.5 基础编辑体验收口时复核作用域语义 | v0.1.5 |
| TS-D15 | 按钮态反查 `inspectTypstTextContext` 基于 Typst 源码局部语法扫描 | 极端嵌套或字符串内含 `#text(` 字面量时可能出现误判；选区跨块时按钮态以「命中最内层调用」近似 | 纯函数、无副作用、不建第二模型；门禁已覆盖 14 项源码反查 + 7 项真机按钮态回显；后续可接入更完整的 Typst AST 查询 | v0.1.5 / 视需要 |
| TS-D16 | 27 个 Ribbon 控件（剪贴板 3 + 字体/字号/字重/行距/段距/样式 6 个下拉 + 行内/对齐/列表/标题 18 个按钮）为自建呈现，Tylina v0.15.2 底座无对应 Ribbon 原子 | 呈现层未与底座共用组件，仅共享命令与语法变换通路 | 在 `docs/ui-atoms.md` Legacy Audit 逐项登记为「确需自建例外」，并给出底座无等价原子的原因；命令通路与语法变换全部复用底座/自有纯函数 | 后续若底座提供 Ribbon 原子层再统一挂接 |
| TS-D17 | v0.1.2 的 Word 打叉截图未随会话到达（工作区与临时目录均无图片文件） | `docs/word-exclusions.md` 只能先按提示词给出的规律建立判读基线，无法逐图编号核对 | 文档中如实标注「截图编号待补图」，不伪造编号与结论；表格上下文选项卡边界项已按四条判据给出复核结论 | 待用户补传截图后逐图补齐 |
| TS-D18 | 字体下拉在 FontBook 暂不可用时退回静态 5 项兜底表；语法层只做「可写入 Typst 字符串」校验，不校验该字体本机是否存在 | 极端情况下用户手写不存在的字体名仍会进入源码，由 Typst 编译期回退 | 下拉选项只来自 FontBook，用户不能从 UI 选到不存在的字体；`isPlausibleFontFamilyName` 拒绝空串、引号、控制字符与超长名称 | v0.1.5 复核不存在的字体提示与 preamble 清理 |

| TS-D19 | 宿主批量删除保护会拦截 Vite `emptyOutDir` 对 `out/renderer/assets`（>50 文件）的 rmSync，导致构建失败 | 新机器上重跑 `verify:all` 时 `build.desktop` 可能失败 | `build-guard.mjs` 构建前把上一轮 `apps/desktop/out` 可逆重命名移出仓库外 `_stale/`；打包包装对 `release/win-unpacked` 采用同样策略；不绕过保护，旧缓存需定期经用户确认清理 | 宿主保护策略变化时复核 |
| TS-D20 | Electron 官方 release 下载偶发 504，阻断 electron-builder 解包 | 无本机缓存的新环境或上游故障时 `package.desktop-dir` 失败 | 打包包装支持 `TYPESTORY_ELECTRON_DIST` 指向官方 Electron zip 本地副本；本机缓存 `electron-v43.0.0-win32-x64.zip` 已验证可用；不修改源序列或放宽产物断言 | 视网络环境优化镜像 |

| TS-D21 | `.typk` 内嵌 `[[packages]]` / `[[fonts]]` 条目在 v0.1.3 已携带精确版本、digest 与字节并解到 C 盘内部临时工作区；但 Tinymist sidecar 固定 `--serve` 启动，未新增按会话注入 `--font-path` / 包缓存参数 | 严格离线异机字体保真仍依赖编译侧字体注入（不改 Tylina 编译/字体通路） | 清单、digest、资源字节与会话内文件完整保留并校验；不靠"本机碰巧装了同名字体"作为声称保证；异机离线字体注入与包缓存接线待后续轮次与 sidecar 能力对齐 | 后续轮次（不改底座编译通路） |
| TS-D22 | 自定义包块 / `#show` / `#let` / 脚本 / 数据加载 / 块级代码以能力面源码入口暴露，不作为 Ribbon 按钮 | 普通用户默认路径不接触源码，高级精细控制仍可达 | 按 A0 第 3 问结论保留 Split / Source Lens / Preamble Area 与快捷键；`docs/capability-map.md` 登记为「仅留源码入口」 | v0.1.4 交集判定后复核 |
| ~~TS-D23~~ | ~~Word 各选项卡打叉截图未随会话到达，逐图编号待补图~~ | **已在 v0.1.4 步骤 1 收口**：用户补传 11 张截图并归档 `docs/media/word-exclusions/`，逐图 20 条判读完成，上下文选项卡边界复核 | `docs/word-exclusions.md` 状态改为已收口；门禁断言 11 张 + 20 行 + 无「待补图」 | 已关闭 |
| TS-D24 | 「Word 有但 Typst 原生弱」项（环绕/层叠、CSL 引文管理、逐字符批注修订、拼写语法/简繁/朗读/翻译、导航窗格、版本历史、演示模式） | 需逐条人工拍板后才决定插波次或进特色线 | `docs/word-feature-coverage.md` §3 列清原因与待拍板选项；本轮不擅自实现、不硬做格式 | 待用户拍板 |
| TS-D25 | 查找替换的「全部替换」作用于当前文档上下文（`applySourceCommandPlanPreservingSelection` 按活动文档反查）：多文件工作区中其他文件（如 `#include` 目标）的匹配仍可查找高亮，但不会被全部替换改写 | `.typk` 常态为单文件，影响面小；多文件替换需按文件逐一捕获上下文，属导出/重命名类事务改动 | `.typ` 常态单主文件不受影响；「转到」按页码跳转未按钮化（查找结果点击承担定位）；跨 `.typk` 保存边界：保存不清撤销栈、替换不自动重放（与 Word 一致），已在 `capability-map.md` 明确 | 多文件工作区需求出现时复核 |

| TS-D26 | v0.1.6 步骤 3 的段落缩进与段前段后用 `#block(inset/above/below)` 包裹整段表达，与 Word「段落对话框」的语义不完全等价 | 包裹会改变该段的块级作用域；嵌套结构下只在已存在的 `#block` 内合并参数 | 纯函数生成补丁并经 `validateDocumentSourceCommandCandidate` 编译校验后才落盘；已在 block 内时合并而非嵌套；E2E 断言合并后 `#block(` 只出现一次 | 基础编辑体验收口时复核作用域语义 |
| TS-D27 | v0.1.6 步骤 3 的「清除格式」与「符号面板」未点亮 | 底座无可信等价 AST 命令 / 符号面板不走唯一补丁通路 | 如实保持非交互占位并写明原因，不臆造等价命令、不写第二套符号面板 | 待底座提供等价原子或用户拍板 |
| TS-D28 | v0.1.6 步骤 3 真实点亮率 57 / 105 = 54.3%，未达 80% 目标 | 差额来自 37 条「已接通但不产生语法补丁」与 11 条未点亮项，属 Word 基础功能本身的构成 | 不收窄分母、不用假按钮凑数；`docs/word-exclusions.md` §4 逐条给原因；门禁锁定分母 105 | 后续轮次按拍板结果逐条推进 |

## 不列入债务的事项（按范围刻意不做）

- docx 双向、Typst 升级、`.typk` 双击打开、`.typstyle`、数学、表设计层、字体嵌入设置、版本历史、安装器美化：均为本轮明确禁止项，按路线图排队，不作为"遗漏"。
- Backstage 9 项与「插入/布局/引用/审阅/视图」选项卡按钮：本轮刻意保持占位，见 `docs/capability-map.md` 原因与归属轮次。
- 旧项目 `typdoc` 的 `.typz` 语义、阶段名与债务编号：不继承、不复用。
