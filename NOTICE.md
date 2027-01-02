# NOTICE

TypeStory（叙页）Copyright (c) 2027 Zhou Michael.
本仓库自有代码与文档以根目录 `LICENSE`（Business Source License 1.1，保留署名）发布。

TypeStory 在底座层接入了下列第三方作品。所有第三方代码保留其原始许可；本文件履行署名与 NOTICE 义务。

## 接入的第三方作品

| 作品 | 版本 / 形态 | 许可 | 用途与义务 |
|---|---|---|---|
| Tylina（`tylina/tylina`） | v0.15.2 源码（tag `v0.15.2`，commit `f72db2176f5daceffe1ff97bf43386640282aaee`）+ 官方 v0.15.2 Windows x64 运行时二进制（`tylina-tinymist.exe`、`tinymist.exe`） | MIT | 桌面壳、编辑器 UI、文档优先编辑面、编译适配。保留 MIT 版权与许可全文：`third_party/tylina/LICENSE`；Tylina 版权归 OrangeX4 与 Tylina contributors 所有。必要时应整段保留其文件头版权声明。 |
| Typst 编译器（`typst/typst`，经 Tylina 锁定的 tinymist 分支引入） | Tylina v0.15.2 锁定 Typst 0.15.1（见 `Cargo.lock` 的 `typst` 条目与 `vendor/tinymist` 提交 `c507e9bc`） | Apache-2.0 | 文档编译与页面渲染。保留版权与 Apache-2.0 许可文本：`third_party/tinymist/LICENSE`；编译进 `tylina-tinymist.exe` / `tinymist.exe` 的 Typst 代码来源由仓库 `Cargo.lock` 与 `vendor/tinymist` 子模块固定。上游未提供独立 NOTICE 文件。 |
| Tinymist（`Myriad-Dreamin/tinymist`，经 `OrangeX4/tinymist` `feat/tylina-web` 分支） | 随 Tylina v0.15.2 固定（`vendor/tinymist` 提交 `c507e9bc90c668bc53fb973bf011aee291630102`） | Apache-2.0 | LSP 与编译引擎。保留 Apache-2.0 许可全文：`third_party/tinymist/LICENSE`（与 `vendor/tinymist/LICENSE` 字节一致）。 |
| typst-pack / typkit（`sagikazarmark/typkit`） | 格式规范（`.typk`） | MIT / Apache-2.0 双许可 | 单文件容器格式依据（v0.1.3 已按 A0 方案落地 manifest v2 + `[[files]]` 声明标准 sidecar；不复制其代码）。 |
| `fflate` | 0.8.3 | MIT | 仓库既有桌面依赖，用于 `.typk` ZIP 解包、打包与写后读回校验；未新增依赖。 |
| Electron | 43.x（随 Tylina） | MIT | 桌面运行时。安装包内保留 `LICENSE.electron.txt` 与 `LICENSES.chromium.html`。 |
| React / React DOM | 19.x | MIT | 编辑器 UI。 |
| Monaco Editor | 0.55.1 | MIT | 源码编辑器（高级入口，非默认界面）。 |
| @tabler/icons-react | 3.x | MIT | 底座原有界面图标依赖。 |
| Lucide Static（`lucide-icons/lucide` 静态 SVG 包 `lucide-static`） | v1.98.0 / v0.544.0（v0.1.5 新增 3 枚） | ISC | TypeStory 全产品唯一功能图标库：44 枚 SVG 入库 `apps/desktop/src/renderer/src/assets/icons/lucide/`（v0.1.2 阶段二新增 table / image / link / sigma / list-tree / book-text / quote 7 枚；v0.1.5 阶段二新增 copy / scissors / clipboard-paste 3 枚），统一 24×24 网格、stroke-width 1.75，经 `LucideIcon.tsx` 消费；保留 ISC 版权与许可全文：`third_party/lucide/LICENSE`。 |
| TypeStory 原创品牌图标 | 自有必要代码/资产 | BSL 1.1（见根 `LICENSE`） | 原创 SVG 母版 `apps/desktop/src/renderer/src/assets/brand/type-story-mark.svg` 与生成的 PNG/ICO/social preview（`scripts/typestory/generate-brand-icons.mjs`），不基于、不改造、不临摹 Word / Fluent / Tylina / Typewave 或任何现成产品图标。 |
| @napi-rs/canvas | 1.0.9 | MIT | 原生图像处理。 |
| node-pty | 1.2.0-beta.14 | MIT | 终端（底座自带）。 |
| 其余 npm 传递依赖 | 版本以 lockfile 为准 | 以各包 `LICENSE` 为准 | 构建产物内 `apps/desktop/out/renderer/licenses/`（打包进 `resources/app.asar`）随包保留。 |

> 说明：Tylina v0.15.2 Windows x64 官方发行包的 `resources/runtime/` 只含 `tinymist.exe`、`tylina-tinymist.exe`、`tinymist-revision.txt`，未附带 `licenses/`、`LICENSE-tinymist` 或 `notices/` 目录；因此本仓库显式补齐 `third_party/tinymist/LICENSE` 与 `third_party/tylina/LICENSE` 作为许可文本留存，不声称存在上游未提供的目录。Electron 的 `LICENSE.electron.txt` 与 `LICENSES.chromium.html` 随安装包 `win-unpacked/` 原样保留。

## 明确排除的作品（未引入、未复制任何代码或资产）

| 作品 | 许可 | 排除原因 |
|---|---|---|
| `flatflax/typst-editor` | GPL-3.0 | 强 copyleft，不引入。仅作能力面旁证阅读。 |
| `Texpile` | AGPL-3.0 | 强 copyleft（网络使用亦触发），不引入。 |
| `PPTist` | AGPL-3.0 | 强 copyleft，不引入。 |
| `Explosion-Scratch/typst-wysiwyg` | 无 LICENSE | 无许可即默认保留全部权利；仅只读思路与视觉，不复制任何代码/资产。 |
| `Typewave for Typst` | 商业软件 | 仅作 Word 式 Ribbon 选项卡划分与排布参照，不引用代码或资产。 |

## 许可纪律

- 不向仓库引入 GPL-3.0 / AGPL-3.0 / 无 LICENSE 项目的代码、文本或资产。
- 不把 Tylina 的 MIT 代码改标为 BSL；TypeStory 自有薄层与 Tylina 底座的许可边界在文件/目录层面保持清晰：`apps/desktop/src/renderer/src/shell/`、`apps/desktop/src/renderer/src/theme/`、`apps/desktop/src/renderer/src/assets/brand/`、`apps/desktop/src/preload/typestory-ribbon.ts`、`packages/editor-host/src/typestory-ribbon*.ts`、`packages/editor/src/app/use-typestory-ribbon.ts`、`scripts/typestory/`、`docs/`、`NOTICE.md`、`LICENSE` 为 TypeStory 自有部分；`third_party/tylina/` 与 Tylina 原有文件保留 MIT；Lucide SVG 保留 ISC（`third_party/lucide/LICENSE`）。
- 私有签名密钥存于仓库外（本机安全目录），只通过环境变量进入构建，不入库。

## v0.1.6 步骤 3 复核

- 本轮新增的 7 枚功能原子与 14 个点亮控件均为仓库自有代码（BSL 1.1），未引入新的第三方代码、资产或依赖。
- 分页符复用底座 Tylina（MIT）的 `createInsertMenuEdit('page-break')` 纯函数变换，未复制其代码到自有模块。
- Word 面板规格的交互范式与视觉思路参考 Microsoft 官方支持文档（逐条登记于 `docs/word-panel-spec.md` §6）；本轮不复制 Microsoft 图标 / 徽标 / 截图资产。
- 许可清账与 NOTICE 合规化按任务书延后到单独一轮，本轮不声称已完成。
