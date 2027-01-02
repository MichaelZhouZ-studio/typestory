# TypeStory 验证指南（`verify:all`）

> 教训：**静态断言看不见运行时契约**。源码里存在 `export`、DOM 里存在按钮、类型检查通过，都不能证明"点击排版页上的字 → 写成语法补丁 → 重编译 → 编辑面刷新"在真实进程里成立。每个新功能都必须把断言加到对应层；能用真实运行时证据的，不用 mock 代替。

## 一条命令

```powershell
npm run verify:all
```

- 从仓库根目录运行；任何阶段失败立即打印 `[verify:all] FAILED stage <阶段名>` 并以非零退出，后续阶段不执行。
- 需要先 `pnpm install --frozen-lockfile`，且本机已有 Electron 43 二进制与 `artifacts/native/` 原生运行时（来源见 `NOTICE.md`）。
- 端到端阶段不依赖真实网络：`TYPESTORY_DISABLE_UPDATE_CHECK=1` 延后后台更新检查；E2E 全程只用一个长生命周期的 Electron 实例（冷启动冒烟是独立的一个进程，见下）。
- 本命令不校验线上 Release 端点；发布后另跑 `npm run verify:update-endpoints`（需要公网，见第 4 节）。

## 分层与阶段名（TypeStory 自有一组，不复用旧项目）

| 顺序 | 阶段名 | 脚本 / 命令 | 证明什么 |
|---|---|---|---|
| 1 | `guard.disk-workspace` | `node scripts/build-guard.mjs` | 物理工作区解析、Node/pnpm 版本、C/D 盘余量、7 天前过期留证清理、签名私钥路径在仓库外、磁盘低于 1 GB 直接失败 |
| 2 | `contracts.repo-truth` | `node scripts/typestory/verify-contracts.mjs` | 命名/许可/提示词原文/NOTICE/账号与版本同步/更新端点为 Release 资产通道/无构建产物入库/无密钥/无第二模型依赖/五列能力面与路线图顺序 |
| 3 | `unit.release-manifest` | `node --test scripts/typestory/release-manifest.test.mjs` | 清单文件名、URL、字段、Ed25519 签名与篡改拒绝、私钥路径守卫、Tylina 更新器 schema 兼容与非法 URL 拒绝 |
| 4 | `component.shell-ssr` | `node scripts/typestory/verify-shell-ssr.mjs` | 真实 `ShellSkeleton` 经 esbuild + `react-dom/server` 渲染：7 个选项卡、开始选项卡 4 个功能分组/29 个控件、其余选项卡分组占位且 0 控件、编辑宿主保留；并调用 `verify-design-tokens.mjs`（两层 token、4 组语义块对比度 ≥ 4.5:1、单解析层、CSP SHA-256、原创 ICO/Lucide ISC）与 `verify-ribbon-syntax.mjs`（7 项纯函数语法闭环 + 14 项源码反查） |
| 5 | `build.desktop` | `pnpm --filter @tylina/desktop build` | TypeScript 类型检查 + electron-vite 主进程/预加载/渲染器构建 |
| 6 | `package.desktop-dir` | `pnpm exec electron-builder --dir --publish never`（`apps/desktop`） | 产物级真实打包（`release/win-unpacked/TypeStory.exe` + 原生运行时） |
| 7 | `smoke.coldstart` | `node apps/desktop/tests/typestory/coldstart-smoke.mjs` | 无文件冷启动：1 个窗口、窗口与文档标题均为 `TypeStory`、外壳 7 选项卡、29 个开始选项卡控件；外观 `ink/dark` 持久化与首帧内联脚本留在 `<head>` |
| 8 | `e2e.runtime-single-instance` | `node apps/desktop/tests/typestory/electron-runtime-e2e.mjs` | 单个 Electron 实例覆盖真实运行时链路（详见下节） |

`npm run verify:static` 可单独跑 1–4 层；`npm run verify:e2e` 直接跑第 7–8 层（要求已打包）。

## 真机端到端阶段断言（`e2e.runtime-single-instance`）

夹具：临时目录内 `main.typ`（420pt × 260pt 页面，含标题 `TypeStory 叙页` 与正文 `Hello TypeStory editable text.`）与 `second.typ`；每次使用全新 `TYLINA_USER_DATA_DIR`。全程只启动一次 Playwright Electron 实例：

1. **打开 → 真实编译**：`[data-testid="tylina-root"]` 的 `data-compile-status="success"`，`.typstIncrementalSvgRoot svg` 存在、`.typst-page-inner` 存在、`foreignObject` 文本块存在，窗口标题含 `main.typ`。
2. **外壳骨架**：`data-typestory-version="0.1.1"`、`data-skin`/`data-mode`；7 个选项卡（文件 + 6 个）名称与顺序冻结；开始选项卡 4 个功能分组、29 个真实控件（含全部 `ts-cmd-*` 测试锚点）；其余 5 个选项卡逐一切换后 `data-active-tab` 正确、分组占位 ≥ 1、**主体内控件数 = 0**；点"文件"打开 Backstage：9 个占位、除关闭按钮外 0 个功能按钮、含 `.typk` 单文件提示；关闭后 Backstage 从 DOM 移除。
2b. **主题解析层单一真源与 2×3 矩阵**：`<head>` 首个脚本内联 `__typestoryTheme`、`window.__typestoryTheme.apply` 为唯一解析入口；`paper`/`ink` × `light`/`dark`/`system` 六组合语义 `--ts-background` 与 `colorScheme` 同步；CDP `Emulation.setEmulatedMedia` 在运行中切换 `prefers-color-scheme`，`system` 模式 `--ts-background` 实时在 `#1c1b18` / `#f7f5f0` 间切换。
3. **能力面契约**：`window.tylina.export.writeResult / chooseDestination`、`documentIntelligence.renderedPositionsForSourceOffset`、`editorSettings.updateColorTheme`、`applicationUpdate.check` 均为函数（事件/返回值契约，不是静态字符串检查）。
4. **点选改字 → 语法补丁 → 重编译 → 刷新**：从真实页面 `boundingBox()` 计算正文词内坐标 → 鼠标点击 → 断言焦点落到 `document-input-bridge` → 键盘输入 `Q` → 读磁盘文件断言它是**恰好插入一个字符 `Q`**（前后缀匹配，字节差 +1，不假定插入位置）→ 断言渲染 SVG 文本包含改后正文行且 `compileStatus=success` → 断言 DOM 非空白（svg≥1、page≥1、foreignObject≥1、文本长度≥10）。
5. **主题三态**：`dark` → `data-theme=dark`（实测 `body` 背景 `rgb(23, 25, 29)`）；`light` → `light`；`system` → 与 `matchMedia('(prefers-color-scheme: dark)')` 一致；最后回到 `light`。
6. **编译出错降级**：在正文点击后输入 `#let bad = (` 打开源码浮窗并触发失败 → `compileStatus=failed`、出现"编译失败 / failed to compile"诊断、**上一帧页面仍在**（page≥1、foreignObject≥1、仍显示改后正文）、继续输入 `Z` 被浮窗接受；`Escape` 取消后恢复 `success`；再次点击正文输入 `W`，磁盘断言恰好插入单字符 `W`，渲染包含新行。
7. **开始选项卡按钮闭环**（v0.1.1 阶段二）：对加粗 / 字号 / 颜色 / 居中对齐 / 行距 / 标题 2 / 无序列表 7 项逐项执行「页面选区 → 点按钮或选下拉 → 磁盘 `.typ` 出现预期 `#strong[...]` / `#text(...)` / `#align(...)` / `#set par(...)` / `== ` / `- ` 语法补丁 → 真实重编译刷新 → `inspectTypstTextContext` 从源码反查并回显按钮态（`aria-pressed` 或 select 值）→ 点撤销恢复原文」；另验重做、以及 `paper`/`ink` × `light`/`dark` 四组合下按钮态与图标 token 可读。
8. **单实例转发**：用同一 `TYLINA_USER_DATA_DIR` 启动第二个 `TypeStory.exe second.typ` → 第二个进程在超时内以退出码 0 退出 → 首个窗口标题变为 `second.typ - TypeStory`、渲染 `Second Story`、窗口数仍为 1。

留证：`e2e-artifacts/latest/result.json` + 6 张截图（Backstage、改字后、暗色、编译错误、恢复改字、按钮命令）、`e2e-artifacts/coldstart/`。`e2e-artifacts/` 与 `release/` 均被 `.gitignore` 忽略，是**一次性可复现留证产物**，不是应用运行时代码。

### 必须显式标为未自动验证的项

- `nativeDialogVerified=false`：导出 PDF/PNG/SVG 的原生保存对话框、NSIS 安装向导点击、真实 Word/WPS 打开 `.docx`、系统文件选择器等无法自动点击的步骤，只列入人工清单（README §9 J1–J7，全部"待用户补验"）。
- 未实测的能力不得在文档或报告里写成"已验证"。

## 新增功能该往哪加断言

| 改动类型 | 必须新增 / 更新的断言 |
|---|---|
| Ribbon 选项卡 / 占位 / Backstage 变更 | `scripts/typestory/verify-shell-ssr.mjs` 的标记检查 + E2E 的壳审计 |
| 新增 Ribbon 功能按钮（v0.1.1 起） | 解锁对应断言；必须验证"点击按钮 → 磁盘 `.typ` 出现预期语法补丁 → 重编译后渲染变化"，不能只查按钮存在 |
| 编辑器 / 文档编辑行为 | `apps/desktop/tests/typestory/electron-runtime-e2e.mjs` 增加真实输入与磁盘/渲染断言；单实例实例复用，不每个用例重启 |
| 更新清单 / 签名 / 发布脚本 | `scripts/typestory/release-manifest.test.mjs` + `verify-update-endpoints.mjs` |
| 许可 / 命名 / 版本 / 范围约束 | `scripts/typestory/verify-contracts.mjs` |
| `.typk` 容器（v0.1.3） | 新增独立真实 `.typk` 夹具 round-trip 阶段；禁止用目录工作区 mock 通过 |

## 4. Release 后端点验证

Release 发布完成后执行：

```powershell
$env:TYPESTORY_PUBLIC_KEY_PATH = "$env:USERPROFILE\.typestory\signing-key.pub.pem"
npm run verify:update-endpoints
```

脚本对以下两个地址追加 `?t=<timestamp>` 缓存破坏参数后请求：

- 直连：`https://github.com/MichaelZhouZ-studio/typestory/releases/latest/download/latest.json`
- 镜像：`https://ghproxy.net/https://github.com/MichaelZhouZ-studio/typestory/releases/latest/download/latest.json`

逐项校验 HTTP 状态、`version` 与 `package.json` 一致、`platforms["windows-x86_64"].url` 指向本版本安装包、安装包签名与本地 `release/release-assets.json` 一致、清单字节的 `latest.json.sig` 可用公钥验签。结果写入 `e2e-artifacts/release-endpoints.json`。镜像不可达时如实记录并返回非零，**不修改源序列、不假装成功**。

## v0.1.2 新增断言（并入既有 8 阶段，不改阶段名）

- `contracts.repo-truth`：`v0.1.2 shell relocation`（`Menu.setApplicationMenu(null)`、无 `createApplicationMenuTemplate` 调用、`AppSurface` 不渲染 `WorkspaceSidebar*`、四页 Backstage 存在、占位容器内无 `<button>`）；`v0.1.2 atoms`（颜色原子唯一实现、字体数据来自 FontBook + `normalizeFontResource`、Legacy Audit 覆盖 29 个控件）。
- `component.shell-ssr`：`verify-design-tokens` 扩到 3 皮肤 × 3 模式 = 9 组合，并断言 classic 的圆角 ≤ 2px、无发散阴影、动效 0ms、`--ts-shadow-raised: none`；`verify-ribbon-syntax` 增加 FontBook 字体名写入/反查闭环与非法字体名拒绝；`verify-shell-ssr` 断言 classic 选项、3 个皮肤按钮、无工作区侧栏文案、字色按钮复用 `TextColorControl`（`data-selection-action="setTextColor"`）。
- `e2e.runtime-single-instance`：皮肤矩阵 3 × 3 = 9 组合（含 classic 硬边实测）、Backstage 四页 + 每个 slot 有 `data-owner` + 0 个功能按钮、字色按钮改为点击底座取色器（8 色板 / 十六进制 / 3 个 RGB / 调色盘按钮 / ✓）并选色板 `#cf222e` 走闭环、字体下拉选项 > 5 且含 CJK 字体并实测选 `Microsoft YaHei` 闭环、Ribbon 外观回读扩到 3 皮肤 × 2 模式。

## v0.1.2 阶段二新增断言（并入既有 8 阶段）

- `contracts.repo-truth`：结构化按钮台账与 `RibbonStructuredControls` 单一实现断言；`preload/typestory-ribbon.ts` 的 `onState` 订阅回放语义（重挂载不得回落空态）。
- `component.shell-ssr`：`verify-ribbon-syntax` 的结构化语法闭环（表格/插图/宽度/列轨/题注/行内与块公式/链接/脚注/标签/引用/目录共 12 项闭环与源码反查）。
- `build.desktop`：构建守卫 `build-guard.mjs` 在构建前将上一轮 `apps/desktop/out` **可逆重命名移出**到仓库外 `_stale/`（rename 非删除），使 Vite `emptyOutDir` 不触发宿主批量删除保护；不绕过保护。
- `package.desktop-dir`：包装脚本 `scripts/typestory/package-desktop-dir.mjs` 断言主进程/预加载/渲染器产物齐全、上一轮 `win-unpacked` 可逆移出、打包后 `app.asar` 为本轮 mtime 且包含 `out/main/index.js` + `out/preload/index.mjs` + renderer 文件；支持 `TYPESTORY_ELECTRON_DIST` 离线指向本机已缓存的官方 Electron zip（上游 504 时使用，二进制不变）。
- `e2e.runtime-single-instance`：12 项结构化按钮真机闭环（语法补丁 → 真实渲染 → 源码反查 → 按钮态回显）、3 皮肤 × 2 模式按钮态与图标可读、9 组合皮肤矩阵；重做后重选正文 run 使按钮态测量有确定选区。

## v0.1.3 新增断言（并入既有 8 阶段）

- `contracts.repo-truth`：v0.1.3 Backstage 只点亮 `data-owner="v0.1.3"` 的位置（属性、位置、文件名、文件类型、保存、另存为），其余位置仍不可交互；`tsBackstageAction` 不引入第二模型。
- `component.shell-ssr`：`verify-ribbon-syntax` 新增 4 项页面级纯函数闭环（setPageMargin / setPageLayout / setDocumentTitle / insertInclude）与前导源码反查、非法输入拒绝；`layout` 选项卡 5 个真实控件、7 选项卡名称与顺序不变。
- `e2e.runtime-single-instance`：`.typk` 单文件全生命周期（标准 typst-pack v2 清单 + SHA-256 校验 + 标准 `project/.typestory/state.json` sidecar → C 盘内部临时工作区 → 单文件编辑 → 原子写回同一 `.typk` → 写后读回比对 → 二次启动/双击转发 → 坏文件中文诊断不白屏 → 单文件目录无额外文件夹）；页面级 3 项真机闭环（语法补丁 → 真实渲染 → 源码反查 → 撤销）、include 源文件与同文档多文件切换；Backstage `litSlots=5, unownedFunctionalButtons=0, slotsWithoutOwner=0`；9 组合与 v0.1.2 能力无退化。
- 单文件生命周期断言说明：临时目录路径不得出现在 `document.title` / `document.body.innerText`；标题栏显示文档名而非 `main.typ`；原生文件对话框与 Word/WPS 打开仍 `nativeDialogVerified=false`，不写成自动验证。

## v0.1.4 新增断言（并入既有 8 阶段，反而收紧）

- `contracts.repo-truth`：新增 4 项（共 23 项）——`word-exclusions` 11 张截图 + 20 条逐图判读且无「待补图」；`word-feature-coverage` 显式交集与不能实现清单逐条原因；`presentation refinement` 351 字体搜索/过滤与四类交互态、零从 0 自生成；与既有 Backstage、原子、结构化断言并存。
- `component.shell-ssr`：新增 `verify-feature-atoms.mjs`（`[feature-atoms] PASS mountPoints=12`），校验 `TYPESTORY_FEATURE_WHITELIST` 与 `docs/feature-atoms.md` 一致、已批准原子入口齐全、未启用原子在 12 处挂载点（含诊断/引导弹窗）注册点 = 0；`shell-ssr` 开始控件由 29 扩为 30（新增 351 字体搜索框）。
- `smoke.coldstart`：版本期望随 0.1.4 同步；开始控件 30、7 选项卡、单实例与 `.typk` 标题规则不退化。
- `e2e.runtime-single-instance`：新增 `featureGateAudit`（`isolatedEntries=0`、`titlebarFeatureGate=typestory-whitelist`、`noticeFunctionalActions=0`，证明 AI 侧栏/双栏/版本历史/批注/魔法星五枚残影五项皆零）；新增 `fontSearch`（351 族过滤 `YaHei` → 2 项、无障碍标签）；修复包裹型纯函数语法命令选区映射，使字体族按钮态源码反查真正通过（不再以硬编码 `readback:true` 代替断言）。

## v0.1.5 新增断言（并入既有 8 阶段，不改阶段名）

- `contracts.repo-truth`（23 → 29 项）：
  - 中文维护 5 项：`docs/naming.md` 中文术语表与禁用别名、O1–O14 中文且全「待用户补验」、五个活文件术语对齐、历史英文技术文档未批量改写、`docs/prompts/` 原文链齐备。
  - 阶段一 1 项：4 枚底座原子白名单批准（导航窗格 / 页面缩略图 / 标准快捷键 / 富诊断）、底座零件复用、7 选项卡不变、Legacy Audit 行数 = 已落地控件数。
  - Backstage 交互断言更新：`data-owner="v0.1.3"` + `data-owner="v0.1.5"`（导出槽位点亮）之外的槽位不得出现可交互控件。
- `unit.release-manifest`：清单单测 + `v015-unit.test.mjs`（富诊断中文翻译、视图 / 剪贴板 / 导出命令校验、注册表一致性 17 启用 / 28 原子）。
- `component.shell-ssr`：开始控件 30 → **33**（新增粘贴 / 剪切 / 复制）；`[feature-atoms] PASS mountPoints=12` 不变。
- `smoke.coldstart`：开始控件 33；版本期望仍 `0.1.4`（步骤 5 发版时随 0.1.5 同步）。
- `e2e.runtime-single-instance`：新增 5 组——导航窗格开合 / 大纲与缩略图切换（按钮态回显）；富错误诊断中文（类别 / 解释 / 建议中文可读、原始诊断保留、保留上一帧）；`Ctrl+B` / `Ctrl+F` 真按键通路；阶段二四项闭环（剪贴板剪切 → 粘贴字节级还原、撤销 / 重做可用性与确定性、`Ctrl+H` 替换全部不暴露源码面板、Backstage 导出槽位 → 导出对话框 → 中文状态「已导出 1 个文件」）。
- 断言位置不变：静态契约加在 `scripts/typestory/verify-contracts.mjs` 的 `check()` 序列；E2E 加在 `apps/desktop/tests/typestory/electron-runtime-e2e.mjs` 对应分段注释处。

## 向前核查（每轮复用方式）

1. 列出上一轮为止所有可见控件（`RibbonHomeControls.tsx` + `ShellSkeleton.tsx`）。
2. 在 `docs/ui-atoms.md` 查每个控件的底座/参考等价零件；无等价零件的登记为「确需自建例外」并写明原因，有等价零件却自建的判为缺陷并更正。
3. `verify-contracts` 断言审计表行数 = 已落地控件数，防止只审新增、放过遗留。

## 数据完整性断言的补法（盲区如何补）

- 断言「枚举源 = 真实系统状态」而不是断言「常量表存在」：字体下拉断言选项数量 > 静态兜底表长度且包含 CJK 字体，并在真机 E2E 里选一个本机字体完成闭环。
- 断言「同一能力只有一处实现」：按特征类名（`documentTextColorPopover`）扫描相关目录，统计定义文件数必须为 1。

## v0.1.6 步骤 3 新增门禁（并入既有八阶段，不新增阶段）

- `contracts.repo-truth`（31 项）：新增「v0.1.6 step 3」1 项——226 个控件逐条有原子 ID；lit 命令必须真的落语法补丁、wired 命令必须不落；新增 7 枚功能原子已登记；`RibbonV016Controls.tsx` 覆盖 14 个新控件；未点亮项（清除格式 / 符号 / 更新目录 / 下一条脚注 / 页面视图 / 标尺 / 缩放）不得出现在点亮判定表里；生成文档必须写出真实点亮率且分母锁定 105。Legacy Audit 行数断言 56 → **70**。
- `unit.release-manifest`：`v016-unit.test.mjs` 新增 5 组——分隔符 / 空白页 / 页码 / 分栏补丁形状、段落度量包裹后合并进同一 `#block`（不嵌套）、字号步进需选区且边界报错、交叉引用插入与 `<label>` 反查、命令契约拒绝非法长度与非法标签。
- `component.shell-ssr`：开始控件 33 → **36**（新增增大 / 减小字号与查找 / 替换入口）；`[word-panel] PASS ... lit=57 wired=37 unlit=11 rate=54.3%`。
- `smoke.coldstart`：开始控件 36、可见占位 19 → **15**、新控件 4 个、假按钮仍为 0。
- `e2e.runtime-single-instance`：新增「v0.1.6 步骤 3」闭环组——页码 / 分栏 / 分栏符 / 分页 / 空白页 / 交叉引用 / 左缩进 / 增大字号逐条验证语法补丁 → 真实渲染 → 按钮态回显 → 撤销还原；另加「替换按钮 → 底座替换对话框 → 唯一补丁通路 → 撤销」一组。
- 断言位置不变：静态契约加在 `scripts/typestory/verify-contracts.mjs`；E2E 加在 `apps/desktop/tests/typestory/electron-runtime-e2e.mjs` 的「v0.1.6 步骤 3」分段。
