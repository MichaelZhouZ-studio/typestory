# NOTICE

TypeStory（叙页）Copyright (c) 2027 Zhou Michael.
本仓库自有代码与文档以根目录 `LICENSE`（Business Source License 1.1，保留署名）发布。

TypeStory 在底座层接入了下列第三方作品。所有第三方代码保留其原始许可；本文件履行署名与 NOTICE 义务。

## 接入的第三方作品

| 作品 | 版本 / 形态 | 许可 | 用途与义务 |
|---|---|---|---|
| Tylina（`tylina/tylina`） | v0.15.2 源码（tag `v0.15.2`，commit `f72db2176f5daceffe1ff97bf43386640282aaee`）+ 官方 v0.15.2 Windows x64 运行时二进制（`tylina-tinymist.exe`、`tinymist.exe`） | MIT | 桌面壳、编辑器 UI、文档优先编辑面、编译适配。保留 MIT 版权与许可全文：`third_party/tylina/LICENSE`；Tylina 版权归 OrangeX4 与 Tylina contributors 所有。必要时应整段保留其文件头版权声明。 |
| Typst 编译器（`typst/typst`，经 Tylina 锁定的 tinymist 分支引入） | 随 Tylina v0.15.2 固定的 typst 版本 | Apache-2.0 | 文档编译与页面渲染。保留版权、许可文本与 NOTICE；见 `third_party/typst/NOTICE`（构建时随依赖分发）。 |
| Tinymist（`Myriad-Dreamin/tinymist`，经 `OrangeX4/tinymist` `feat/tylina-web` 分支） | 随 Tylina v0.15.2 固定 | Apache-2.0 | LSP 与编译引擎。保留版权、许可文本（`resources/runtime` 随包的 `licenses/`、`LICENSE-tinymist`）。 |
| typst-pack / typkit（`sagikazarmark/typkit`） | 格式规范（`.typk`） | MIT / Apache-2.0 双许可 | 未来单文件容器格式依据（v0.1.3 落地，本轮仅方案核实）。不复制其代码。 |
| Electron | 43.x（随 Tylina） | MIT | 桌面运行时。安装包内保留 `LICENSE.electron.txt` 与 `LICENSES.chromium.html`。 |
| React / React DOM | 19.x | MIT | 编辑器 UI。 |
| Monaco Editor | 0.55.1 | MIT | 源码编辑器（高级入口，非默认界面）。 |
| @tabler/icons-react | 3.x | MIT | 界面图标。 |
| @napi-rs/canvas | 1.0.9 | MIT | 原生图像处理。 |
| node-pty | 1.2.0-beta.14 | MIT | 终端（底座自带）。 |
| 其余 npm 传递依赖 | 版本以 lockfile 为准 | 以各包 `LICENSE` 为准 | 构建产物内 `out/renderer/licenses/` 与 `resources/licenses/` 随包保留。 |

> 上表中 Tylina 实际随包附带的 `licenses/`、`LICENSE-tinymist`、`notices/` 目录在打包时原样进入安装包 `resources/runtime/`，不得删除或改写。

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
- 不把 Tylina 的 MIT 代码改标为 BSL；TypeStory 自有薄层与 Tylina 底座的许可边界在文件/目录层面保持清晰：`apps/desktop/src/renderer/src/shell/`、`apps/desktop/src/main/typestory/`、`scripts/verify-*`、`docs/`、`NOTICE.md`、`LICENSE` 为 TypeStory 自有部分；`third_party/tylina/` 与 Tylina 原有文件保留 MIT。
- 私有签名密钥存于仓库外（本机安全目录），只通过环境变量进入构建，不入库。
