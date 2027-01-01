# Changelog

本项目的版本号只跟“有没有变动并打包”走：每一轮推进 = 一个版本号 = 一次打包 + 一个 tag + 一个 Release。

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
