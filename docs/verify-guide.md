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
| 4 | `component.shell-ssr` | `node scripts/typestory/verify-shell-ssr.mjs` | 真实 `ShellSkeleton` 经 esbuild + `react-dom/server` 渲染：7 个选项卡、默认 4 个分组占位、Ribbon 主体 0 个交互控件、编辑宿主保留 |
| 5 | `build.desktop` | `pnpm --filter @tylina/desktop build` | TypeScript 类型检查 + electron-vite 主进程/预加载/渲染器构建 |
| 6 | `package.desktop-dir` | `pnpm exec electron-builder --dir --publish never`（`apps/desktop`） | 产物级真实打包（`release/win-unpacked/TypeStory.exe` + 原生运行时） |
| 7 | `smoke.coldstart` | `node apps/desktop/tests/typestory/coldstart-smoke.mjs` | 无文件冷启动：1 个窗口、窗口与文档标题均为 `TypeStory`、外壳 7 选项卡、0 功能按钮 |
| 8 | `e2e.runtime-single-instance` | `node apps/desktop/tests/typestory/electron-runtime-e2e.mjs` | 单个 Electron 实例覆盖真实运行时链路（详见下节） |

`npm run verify:static` 可单独跑 1–4 层；`npm run verify:e2e` 直接跑第 7–8 层（要求已打包）。

## 真机端到端阶段断言（`e2e.runtime-single-instance`）

夹具：临时目录内 `main.typ`（420pt × 260pt 页面，含标题 `TypeStory 叙页` 与正文 `Hello TypeStory editable text.`）与 `second.typ`；每次使用全新 `TYLINA_USER_DATA_DIR`。全程只启动一次 Playwright Electron 实例：

1. **打开 → 真实编译**：`[data-testid="tylina-root"]` 的 `data-compile-status="success"`，`.typstIncrementalSvgRoot svg` 存在、`.typst-page-inner` 存在、`foreignObject` 文本块存在，窗口标题含 `main.typ`。
2. **外壳骨架**：`data-typestory-version="0.1.0"`；7 个选项卡（文件 + 6 个）；逐个切换 6 个选项卡后 `data-active-tab` 正确、分组占位 ≥ 1、**主体内 `button/input/select/textarea` 数量 = 0**；点"文件"打开 Backstage：9 个占位、除关闭按钮外 0 个功能按钮、含 `.typk` 单文件提示；关闭后 Backstage 从 DOM 移除。
3. **能力面契约**：`window.tylina.export.writeResult / chooseDestination`、`documentIntelligence.renderedPositionsForSourceOffset`、`editorSettings.updateColorTheme`、`applicationUpdate.check` 均为函数（事件/返回值契约，不是静态字符串检查）。
4. **点选改字 → 语法补丁 → 重编译 → 刷新**：从真实页面 `boundingBox()` 计算正文词内坐标 → 鼠标点击 → 断言焦点落到 `document-input-bridge` → 键盘输入 `Q` → 读磁盘文件断言它是**恰好插入一个字符 `Q`**（前后缀匹配，字节差 +1，不假定插入位置）→ 断言渲染 SVG 文本包含改后正文行且 `compileStatus=success` → 断言 DOM 非空白（svg≥1、page≥1、foreignObject≥1、文本长度≥10）。
5. **主题三态**：`dark` → `data-theme=dark`（实测 `body` 背景 `rgb(23, 25, 29)`）；`light` → `light`；`system` → 与 `matchMedia('(prefers-color-scheme: dark)')` 一致；最后回到 `light`。
6. **编译出错降级**：在正文点击后输入 `#let bad = (` 打开源码浮窗并触发失败 → `compileStatus=failed`、出现"编译失败 / failed to compile"诊断、**上一帧页面仍在**（page≥1、foreignObject≥1、仍显示改后正文）、继续输入 `Z` 被浮窗接受；`Escape` 取消后恢复 `success`；再次点击正文输入 `W`，磁盘断言恰好插入单字符 `W`，渲染包含新行。
7. **单实例转发**：用同一 `TYLINA_USER_DATA_DIR` 启动第二个 `TypeStory.exe second.typ` → 第二个进程在超时内以退出码 0 退出（实测约 0.36 s）→ 首个窗口标题变为 `second.typ - TypeStory`、渲染 `Second Story`、窗口数仍为 1。

留证：`e2e-artifacts/latest/result.json` + 5 张截图（Backstage、改字后、暗色、编译错误、恢复改字）、`e2e-artifacts/coldstart/`。`e2e-artifacts/` 与 `release/` 均被 `.gitignore` 忽略，是**一次性可复现留证产物**，不是应用运行时代码。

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
