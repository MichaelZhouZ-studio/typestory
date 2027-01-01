# TypeStory（叙页）

> 像写故事一样专注写作，认真对待书写的内容。

TypeStory 是一个以 **Typst 语法为唯一真源、编译结果为唯一视觉真源** 的桌面文档编辑器。编辑表面直接盖在真实排版后的页面上：点击文档里的字就能改，改动落成 Typst 语法补丁，随后增量重编译并刷新页面。不维护第二份富文本模型，不存在“HTML/CSS 近似层 + 导出另算”的第二套排版。

- 仓库：`MichaelZhouZ-studio/typestory`（默认分支 `main`）
- 版本：`0.1.4`（归位轮）；`v0.1.3` 已上线，Release 与 `latest.json` 见 GitHub
- 许可证：BSL 1.1（保留署名），见 `LICENSE`；第三方许可见 `NOTICE.md`
- 底座：Tylina v0.15.2（MIT），见 `NOTICE.md`

## 1. 本轮范围（v0.1.2 外壳归位 + 结构化元素）

按路线图顺序推进 v0.1.2 两阶段，不插队、不跳号：

- **阶段一（外壳归位与原子化复用）**：新增 `classic`（经典蓝）第三组 Global 取值，三套皮肤 × 三模式共 9 组合；移除原生菜单栏与「工作区」侧栏；全参考库原子台账 `docs/ui-atoms.md` + 29 个已落地控件向前核查；Ribbon 字色收敛到底座 `TextColorControl` 原子、字体下拉数据源改为 FontBook 真实枚举；Backstage 四页位置骨架与资料资产登记（内置 AI 对话框 / API 接口只登记不实现）。
- **阶段二（能力面按钮化②）**：按「图纸拼图判据」在「插入」/「引用」选项卡落地 12 项结构化闭环（表格插入/列轨/底座表格编辑器桥接、插图与宽度改写、题注、行内/块公式、链接、脚注、标签、交叉引用、目录）；复用底座 `createInsertMenuEdit` 与表格编辑器原子，新增 7 枚 Lucide (ISC) 图标（共 41 枚）；`docs/capability-map.md` 五列台账更新。
- **回归**：`npm run verify:all` 沿用 8 阶段名称与检查范围，新增断言并入既有阶段；v0.1.0 / v0.1.1 全部能力回归，`nativeDialogVerified=false` 如实保留。
- **发版**：`TypeStory-0.1.2-win-x64.exe` + 两枚 `.sig` + `updates/latest.json`（Release 资产通道）。

明确**不做**：`.typk` 双击打开（v0.1.3）、docx 双向（v0.1.6）、任何特色功能、Typst 升 0.15、审阅重做；不新增选项卡、不改 7 选项卡顺序、不放假按钮。

## 2. 单文件交付硬红线

最终交付形态对标 `.docx`：用户可见层面永远是**一个可双击打开、可编辑、可保存回同一文件的单文件文档**。容器定为 `.typk`（单文件 ZIP）。

- Tylina 的目录型工作区只是内部实现（相当于 Word 解压 `.docx` 的临时目录），对用户完全不可见。
- 打开：单文件 → 内部临时工作区；保存：写回同一个单文件。
- **禁止**把目录选择器 / 工作区选择器作为普通用户的默认打开方式；**禁止**把内部临时目录暴露给用户。
- 本轮只在方案与门禁层面确认该链路（`docs/roadmap.md` 标注 v0.1.3 落地），**不实现双击打开**。

## 3. 技术栈

| 层 | 选型 |
|---|---|
| 桌面壳 | Electron 43 + electron-vite（继承 Tylina v0.15.2） |
| 编辑器 | Tylina `@tylina/editor`（Document-first、source-backed、Monaco） |
| 编译引擎 | Typst / Tinymist（Tylina 锁定的 `tylina-tinymist` 原生运行时 + `tinymist.exe` LSP） |
| 语言 | TypeScript 6 / React 19 |
| 打包 | electron-builder 26（NSIS，用户级安装） |
| 门禁 | Node 脚本 + `@playwright/test`（Electron 单实例端到端） |

## 4. 开发与构建

```powershell
# 环境：Node 22+、pnpm 11.9、Windows x64
pnpm install --frozen-lockfile
npm run verify:all                        # 一键门禁：守卫/契约/单测/组件SSR/构建/打包/冷启动/E2E
npm run verify:static                     # 只跑前 4 层静态与结构检查
npm run verify:e2e                        # 只跑打包后的冷启动与单实例 E2E（需先打包）

# 发版（私钥在仓库外，仅经环境变量进入构建）
$env:TYPESTORY_SIGNING_KEY_PATH = "$env:USERPROFILE\.typestory\signing-key.pem"
npm run release:win                       # 构建 + NSIS 安装包 + 两枚 .sig + latest.json（release/）

# Release 发布后校验直连与镜像端点
$env:TYPESTORY_PUBLIC_KEY_PATH = "$env:USERPROFILE\.typestory\signing-key.pub.pem"
npm run verify:update-endpoints
```

原生运行时二进制（`tylina-tinymist.exe`、`tinymist.exe`）来自 Tylina v0.15.2 官方 Windows x64 发行包，按 `NOTICE.md` 保留许可后放入 `artifacts/native/`（不入库，`artifacts/` 已被 `.gitignore` 忽略）。`release:win` 直接调用 electron-builder（`apps/desktop` 为工作目录），不触发 Rust 重编译；本轮未从 Rust 源码重建运行时（见 `docs/tech-debt.md` TS-D08）。

## 5. 目录导航

- `docs/naming.md` — 命名冻结表（唯一命名真源）
- `DESIGN.md` — 两层设计 token、2 皮肤 × 3 模式与参考项目落地对照
- `docs/capability-map.md` — 语法能力面 → 编辑界面 → 按钮 五列台账
- `docs/prompts/v0.1.1.md` / `docs/prompts/v0.1.0.md` — 两轮任务书原文
- `docs/roadmap.md` — 固定台账（本轮推进 / 还欠什么 / 后续版本顺序）
- `docs/tech-debt.md` — 技术债台账
- `docs/verify-guide.md` — `verify:all` 分层、阶段名与加断言位置
- `docs/release-signing.md` — Ed25519 发布签名公钥与验签方法
- `docs/word-reference.md` — Word 功能列表对照与选项卡排布参照（只作参照）
- `docs/reports/base-assessment.md` — A0 四问核实报告
- `docs/reports/v0.1.0-final.md` — v0.1.0 底座定型轮终报
- `docs/prompts/v0.1.0.md` — 本轮提示词原文
- `NOTICE.md` / `LICENSE` — 许可与署名

## 6. 发版与更新

- 更新清单：`https://github.com/MichaelZhouZ-studio/typestory/releases/latest/download/latest.json`（Release 资产通道，不放分支文件）。
- 镜像：`https://ghproxy.net/` + Release 资产 URL（仅代理 release 资产与清单 JSON）。
- 每个版本：`package.json` / 安装包名 / 关于页 / README / CHANGELOG 同步；tag 不覆盖旧 tag。
- 签名：Ed25519，两枚 `.sig` 随 Release 上传（安装包 `.sig` 与 `latest.json.sig`）；私钥在仓库外安全目录，仅经环境变量进入构建。

## 7. 许可

TypeStory 自有部分：Business Source License 1.1（保留署名），`LICENSE`。
Tylina 底座：MIT，`third_party/tylina/LICENSE`。其他第三方见 `NOTICE.md`。

## 8. 已知限制（v0.1.2）

- 「开始」选项卡已落地文本/段落 29 个真实控件；Backstage 9 项与「插入/布局/引用/审阅/视图」5 个选项卡仍为分组占位，无功能按钮（符合本轮范围，逐条原因与归属轮次见 `docs/capability-map.md`）。
- 字体族/字号/字重/对齐采用 `#text(...)` / `#align(...)` 包裹，行距/段距/两端对齐采用 `#set par(...)`；跨段落选区的作用域语义与 Word 未必完全等价（见 `docs/tech-debt.md` TS-D14）。
- `.typk` 单文件双击打开与保存回写尚未实现（方案见 `docs/reports/base-assessment.md`，计划 v0.1.3）。
- 审阅 / 修订 / 批注 / 完整撤销栈尚未实现（方案与再止损判定线见报告）。
- 默认界面仍继承 Tylina 的桌面布局：Split / Source Lens 作为“高级 / 需要时”入口保留，未完全降级为普通用户不可见的薄层。
- 原生系统对话框、真实 Word/WPS 打开 `.docx`、NSIS 安装向导人工点击等无法自动化，标为人工验收项（`nativeDialogVerified=false`）。
- 更新安装（下载并执行新版本）仅做清单与签名验证，不自动替换当前安装；应用内不自动验签，验签由发布/校验脚本完成。
- 帮助文档内容、内部包名 `@tylina/*` 与部分原生菜单仍保留上游 Tylina 名称（产品可见主名称、窗口标题、关于页与安装包已统一为 TypeStory），见 `docs/tech-debt.md` TS-D11。
- 仅提供 Windows x64 安装包。

## 9. 人工验收清单（待用户补验）

| 编号 | 验收项 | 状态 |
|---|---|---|
| J1 | `npm run verify:all` 一条命令全绿（含端到端阶段） | 待用户补验（自动阶段见 `docs/verify-guide.md` 实测输出） |
| J2 | 安装 v0.1.0 → 打开文档 → 在排版后的页面上直接点选改字 → 写回后重编译结果一致 | 待用户补验（端到端阶段已自动覆盖运行时链路，安装向导人工点击不自动化） |
| J3 | 故意写坏语法 → 编辑器仍可继续写字、不空白、有诊断 | 待用户补验（端到端阶段已自动覆盖降级，界面观感待人工） |
| J4 | 主题浅/深/跟随系统、单实例二次启动转发、导出 PDF/PNG/SVG 正常 | 待用户补验（主题与单实例已进程级冒烟，导出对话框为原生界面 `nativeDialogVerified=false`） |
| J5 | 全程无源码面板作为默认路径；Ribbon/Backstage 外壳骨架可见但无功能按钮 | 待用户补验 |
| J6 | GitHub Release v0.1.0 带安装包 + 两枚 `.sig` + `updates/latest.json` | 待用户补验（已上传，链接见 Release 页） |
| J7 | 普通用户打开与保存始终面向一个文件，无目录选择器作为默认路径 | 待用户补验（本轮为方案确认，v0.1.3 起实测） |

### v0.1.1 人工验收清单（全部待用户补验）

| 编号 | 验收项 | 状态 |
|---|---|---|
| K1 | `npm run verify:all` 8 阶段一条命令全绿 | 待用户补验（自动阶段已跑绿，见 `docs/verify-guide.md`） |
| K2 | 两套皮肤 `paper` / `ink` 各自浅色、深色观感完整；切皮肤只换配色与质感，布局与控件不变 | 待用户补验 |
| K3 | 默认跟随系统：运行中改 Windows 深浅色实时跟随；显式浅/深覆盖系统且重启保持；改回跟随系统实时恢复 | 待用户补验（自动门禁已验 CDP 系统偏好切换与重启保持） |
| K4 | 冷启动首帧无白闪/无主题跳变；系统偏好为深色时首次打开即为深色 | 待用户补验（首帧内联脚本与启动色已自动验证） |
| K5 | 外壳无巨大衬线标题、无虚线占位框、无内部调试文案、无重复标题；表面层级与间距节奏成立 | 待用户补验 |
| K6 | 品牌图标为原创、亮暗底均可辨；功能图标全产品同一套、风格统一 | 待用户补验 |
| K7 | 文本段落按钮逐项可用：改字体/字号/加粗/对齐/标题/列表后真实排版立即变化，撤销可回退，中文输入正常 | 待用户补验（7 项真机闭环与撤销/重做已自动覆盖） |
| K8 | 7 个选项卡名称与顺序不变；无假按钮；未落地项在 `capability-map` 有原因与归属轮次 | 待用户补验 |
| K9 | v0.1.0 能力无退化：排版页直接点选改字、写坏语法仍可输入、单实例、主题三态 | 待用户补验（真机端到端已自动覆盖） |
| K10 | GitHub Release v0.1.1 带安装包 + 两枚 `.sig` + `updates/latest.json`；帮助/选项处检查更新能发现 0.1.1 | 待用户补验（资产上传与端点直连已自动验证；应用内点击人工） |

### v0.1.2 人工验收清单（待用户补验）

- **L1** `npm run verify:all` 8 阶段一条命令全绿
- **L2** 三套皮肤 `paper` / `ink` / `classic` 各自浅深完整；`classic` 硬朗边缘（直角/极小圆角、1px 实描边、扁平无硬阴影、硬边 hover/pressed 实色块）；切换皮肤只换配色与质感
- **L3** 跟随系统三态与首帧无闪在三套皮肤下均无退化
- **L4** 无原生菜单栏；原菜单功能在 Ribbon / Backstage 有明确位置
- **L5** 无「工作区」侧栏；无目录选择器作为默认路径
- **L6** Ribbon 字色按钮点开即底座取色器（色板 / 十六进制 / RGB / ✓），改色后真实排版立即变化、按钮态回显、撤销可回退
- **L7** 结构化元素按钮逐项可用：表格跨格选中不串全文、列宽可拖，图片可 resize，题注/公式/脚注/链接/引用/目录落地后真实排版立即变化（门禁真机 12 项闭环已通过；**待用户补验**）
- **L8** Backstage 四页位置齐全、无假按钮、占位均有归属轮次；AI 对话框 / API 接口只见资料登记、无空壳入口
- **L9** 7 个选项卡名称与顺序不变；打叉项未混入；未落地项在 `capability-map` 有原因与归属轮次
- **L10** v0.1.0 / v0.1.1 能力无退化；界面文案与验收清单仍中文
- **L11** GitHub Release v0.1.2 带安装包 + 两枚 `.sig` + `updates/latest.json`；帮助/选项处检查更新能发现 0.1.2（**待用户补验**：资产上传与端点直连验签已自动验证，应用内点击人工）
- **L12** 字体下拉列出完整本机已安装字体（含等线/宋体/微软雅黑等中文字体与西文字体）；选任一字体后真实排版立即变化、中文正常
- **L13** 逐一查看已落地控件：观感与底座零件一致、无数据缺漏；改值后真实排版立即变化、按钮态回显、撤销可回退

### v0.1.3 范围与人工验收清单（待用户补验）

- **阶段一**：`.typk` 单文件全生命周期（typst-pack v2 标准清单 + SHA-256 校验 + `project/.typestory/state.json` sidecar → C 盘内部临时工作区 → 原子写回同一文件）；双击文件关联与单实例转发；Backstage 点亮属性/打开/保存/另存为的位置，其余仍占位。
- **阶段二**：页面级 5 个真实控件（页边距 / 纸张布局 / 文档标题 / include 源文件 / 多文件切换）；`capability-map` 能力面全集闭合定稿；源码入口层不伪装成按钮。
- **门禁**：`npm run verify:all` 8 阶段全绿；本地安装包与两枚 Ed25519 签名已生成；因本地代理 `github.com:443` CONNECT 504，按用户指令仅本地实现，未 push / 未打 tag / 未创建 Release。

| 编号 | 验收项 | 状态 |
|---|---|---|
| M1 | `npm run verify:all` 8 阶段一条命令全绿 | 待用户补验（自动阶段已跑绿） |
| M2 | 双击 `.typk` 文件冷启动直达编辑页、内容不空白；坏文件回首页有提示、不白屏 | 待用户补验（真机自动闭环已通过，系统双击关联人工） |
| M3 | 编辑 → 保存 → 关闭 → 重开同一 `.typk`，内容与排版一致；始终是一个文件，无文件夹、无目录选择器、无内部临时路径露出 | 待用户补验 |
| M4 | 换机器/离线场景下字体与 packages 版本随单文件携带、编译不走样（按可实测范围） | 待用户补验（见 `docs/tech-debt.md` TS-D21 边界） |
| M5 | Backstage 属性、打开文件位置、信息页相关块、保存/另存为可用；其余位置仍为明确「待接入」占位、无假按钮 | 待用户补验（原生文件对话框 `nativeDialogVerified=false`） |
| M6 | 页面级按钮逐项可用：可视化改页边距 / 页面布局 / 文档标题后真实排版立即变化、按钮态回显、撤销可回退；多文件切换与 include 源文件编辑后重编译一致 | 待用户补验（自动闭环已通过） |
| M7 | 自定义包块 / `#show` / `#let` / 脚本 / 数据加载 / 块级代码以高级源码入口可达，不静默丢、不硬塞进 Ribbon、普通用户默认路径不接触源码 | 待用户补验 |
| M8 | `capability-map` 五列能力面全集闭合，未落地项均有原因与归属轮次；Word 必需交集待判项明确交给 v0.1.4 | 待用户补验 |
| M9 | 三皮肤 × 三模式、首帧无闪、跟随系统、字体下拉全量、颜色取色器、结构化元素按钮、29 控件、状态回放均无退化 | 待用户补验 |
| M10 | 7 个选项卡名称与顺序不变；界面文案与验收清单仍中文；AI 对话框 / API 接口仍只见资料登记、无空壳入口；默认视图不显示源码、标题栏不显示 `main.typ` | 待用户补验 |
| M11 | GitHub Release v0.1.3 带安装包 + 两枚 `.sig` + `updates/latest.json`；检查更新能发现 0.1.3 | 待用户补验（本轮仅本地实现，未 push/tag/Release） |
| M12 | 原生文件对话框、Word/WPS 打开等无法自动化项按人工项记录，`nativeDialogVerified=false` 如实保留 | 待用户补验 |

### v0.1.4 范围与人工验收清单（待用户补验）

- **步骤 0**：`v0.1.3` 上线收口（main、tag、Release 4 资产、`latest.json` 直连 `200 / 0.1.3`）。
- **阶段一**：11 张 Word 打叉截图逐图判读收口；`docs/feature-atoms.md` 与注册层单一真源（10 启用 / 11 隔离），AI 侧栏 / 双栏 / 引导弹窗五枚残影五项摘注册；351 字体搜索/过滤与下拉四态精修。
- **阶段二**：`docs/word-feature-coverage.md` Word 必需交集与不能实现清单（逐条原因）+ 待用户拍板项；稳定版「检查更新」入口只登记归 v0.1.10。

| 编号 | 验收项 | 状态 |
|---|---|---|
| N1 | `npm run verify:all` 8 阶段一条命令全绿 | 待用户补验（自动阶段已跑绿） |
| N2 | GitHub 上 `v0.1.3` tag / Release 4 资产 / `latest.json` 指向 0.1.3；随后 `v0.1.4` Release 齐备、检查更新能发现 0.1.4 | 待用户补验（v0.1.3 已实测上线） |
| N3 | `feature-atoms.md` 白名单与注册清单一致；未启用原子在全部挂载点（含诊断/测试态弹窗）注册点为 0；已批准原子入口齐全 | 待用户补验（门禁实测 0） |
| N4 | AI 对话侧栏、双栏、冒烟弹窗五枚底座入口残影全部消失；诊断弹窗为纯诊断态、零功能入口、无假按钮 | 待用户补验 |
| N5 | 字体 / 字号等下拉浮层与成熟项目规范一致：351 族可搜索过滤、键盘导航与无障碍标签可用、选中态回显、四类交互态清晰 | 待用户补验（自动过滤与反查已通过） |
| N6 | 三皮肤 × 三模式 9 组合下精修零件可读、对比度达标、`classic` 硬朗边缘不退化；颜色取色器唯一实现不回退 | 待用户补验 |
| N7 | Word 必需交集逐项状态可查；不能实现清单每条都有原因，无硬做的格式 | 待用户补验 |
| N8 | 7 个选项卡名称与顺序不变；打叉项未混入；未落地项在 `capability-map` 有原因与归属轮次；Backstage 占位仍有归属 | 待用户补验 |
| N9 | `.typk` 双击直达编辑页、保存写回同一文件、标题栏文档名、坏文件中文诊断；默认视图不显示源码 | 待用户补验 |
| N10 | v0.1.3 / v0.1.2 / v0.1.1 能力无退化：页面级 5 控件、12 结构化闭环、7 文本段闭环、29 控件、状态回放、351 字体、9 组合、单实例 | 待用户补验 |
| N11 | 界面文案与验收清单仍中文；AI 对话框 / API 接口 / 稳定版更新入口仍只见资料登记、无空壳入口 | 待用户补验 |
| N12 | TS-D21 在 `tech-debt.md` 如实登记、未被擅自实现或声称完成 | 待用户补验 |
| N13 | GitHub Release v0.1.4 带安装包 + 两枚 `.sig` + `latest.json`；`releases/latest/download/latest.json` 直连返回 0.1.4 且签名匹配 | 待用户补验 |
| N14 | 原生文件对话框、Word/WPS 打开等无法自动化项按人工项记录，`nativeDialogVerified=false` 如实保留 | 待用户补验 |
