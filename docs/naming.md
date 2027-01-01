# TypeStory 命名冻结表（v0.1.2）

> 本表是 TypeStory 唯一的命名真源。任何文档、代码、安装包、Release、界面文案都必须使用本表中的字面量，禁止出现第二套名字。

| 项 | 冻结值 | 说明 |
|---|---|---|
| 项目名（英文） | `TypeStory` | 英文正式名，大小写固定为 `TypeStory` |
| 项目名（中文） | `叙页` | 仅作中文并列名，不作仓库名或可执行文件名 |
| 仓库 | `MichaelZhouZ-studio/typestory` | 默认分支 `main`，第一天起生效 |
| 包名（npm） | `typestory` | `package.json` 的 `name` |
| 应用 ID | `studio.michaelzhou.typestory` | electron-builder `appId` |
| 主程序 | `TypeStory` / `TypeStory.exe` | electron-builder `productName` 与可执行文件名 |
| 安装包 | `TypeStory-<version>-win-x64.exe` | 例如 `TypeStory-0.1.0-win-x64.exe`（NSIS，用户级安装） |
| 便携解包目录 | `win-unpacked/` | 仅供门禁与冒烟使用，不作为用户交付形态 |
| 单文件文档容器 | `.typk` | 单文件 ZIP 容器（typst-pack `format-version = 2`，见 `docs/reports/base-assessment.md` §2.1）；v0.1.3 已落地双击文件关联、C 盘内部临时工作区与原子写回同一文件；私有 sidecar 作为标准项目文件 `project/.typestory/state.json` 在 `[[files]]` 声明 SHA-256，不新增未声明 ZIP 成员；**用户可见交付永远是一个文件，禁止文件夹形态** |
| 禁止的旧容器名 | `.typz` | 旧项目 TypDoc 的自定义语义，本仓库不沿用、不实现、不提及语义 |
| 更新清单 | `updates/latest.json` | 仅作为 GitHub Release 资产发布；端点 `https://github.com/MichaelZhouZ-studio/typestory/releases/latest/download/latest.json` |
| 镜像 | `https://ghproxy.net/` + Release 资产 URL | 镜像仅代理 release 资产与更新清单 JSON，不用于项目文件夹或仓库目录 |
| 许可证 | `Business Source License 1.1`（BSL 1.1，保留署名） | 参数见根目录 `LICENSE` |
| 许可人 | `Zhou Michael` | BSL `Licensor` |
| 变更日期 | `2031-01-01` | BSL `Change Date` |
| 变更许可证 | `Apache License, Version 2.0` | BSL `Change License` |
| 关于页产品名 | `TypeStory 叙页` | 设置/关于中展示 |
| 版本号 | `0.1.1` | 与 `package.json`、安装包名、`about`、README、CHANGELOG、tag、Release 同步 |
| 皮肤（skin） | `paper`（纸页） / `ink`（墨夜） / `classic`（经典蓝） | 三套皮肤共用一套语义 token 名与组件契约，各自自带明暗，只换 Global 取值不换布局；`classic` 为硬朗边缘（v0.1.2） |
| 外观模式（mode） | `system`（默认） / `light` / `dark` | DOM 双属性 `data-skin × data-mode`；解析结果 `data-theme` 由唯一首帧解析层给出 |
| 两层设计 token | Global / Semantic，组件只消费 `--ts-*` | 落盘 `DESIGN.md` + `apps/desktop/src/renderer/src/theme/tokens.css`，再桥接到 `--tylina-*` |
| 原创品牌图标（自有资产） | `type-story-mark.svg` / `type-story-{16,32,48,64,128,256}.png` / `type-story.ico` | 原创 SVG 母版，生成脚本 `scripts/typestory/generate-brand-icons.mjs`，不基于任何现成产品图标 |
| 功能图标库 | Lucide (ISC) v1.98.0，41 枚 SVG | `apps/desktop/src/renderer/src/assets/icons/lucide/`，统一 24×24 网格、stroke-width 1.75；许可见 `NOTICE.md` 与 `third_party/lucide/LICENSE` |
| 样式包 | `.typstyle` | 样式包统一扩展名；本轮仅命名，不实现 |

## 真源规则（每轮共识复用）

1. **Typst 语法是唯一真源**：文档内容只保存在 `.typ` 源码里。
2. **编译结果是唯一视觉真源**：编辑面直接覆盖在真实 Typst 编译出的页面/SVG 上。
3. **编辑动作落成语法补丁**：任何界面操作最终写回 Typst 源码，不维护第二份富文本模型。
4. **禁止第二套 CSS 排版引擎**：不得用 HTML/CSS 近似层替代真实编译结果。
5. `state` 类私有数据只存审阅、批注、偏好，不存文档模型快照。
6. **主题解析层单一真源**：`apps/desktop/src/renderer/src/theme/first-frame.js` 同时用于首帧内联脚本与 `globalThis.__typestoryTheme`；禁止组件各自读 `matchMedia` 或养护第二套主题状态。
7. **Ribbon 按钮纯函数语法变换**：按钮只发出 `TypeStoryRibbonCommand`，经既有 `SourceCommandPlan` 校验与应用通路落成 Typst 语法补丁；按钮态从 Typst 源码反查，不从 UI 模型反推。

## 禁用词

- 旧项目名 `TypDoc` 只允许出现在 `docs/reports/base-assessment.md` 的历史教训引述与 `NOTICE.md` 的排除说明中。
- 旧容器语义 `.typz` 不在代码、界面、脚本中出现。
- 旧项目 `verify:all` 阶段名与用例编号不在本仓库复用。
