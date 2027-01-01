# Changelog

本项目的版本号只跟“有没有变动并打包”走：每一轮推进 = 一个版本号 = 一次打包 + 一个 tag + 一个 Release。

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
