# TypeStory 命名冻结表（v0.1.5）

> 本表是 TypeStory 唯一的命名真源，也是五个中文活文件的**唯一中文口径**。任何文档、代码、安装包、Release、界面文案都必须使用本表中的字面量，禁止出现第二套名字。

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
| 版本号 | `0.1.5` | 与 `package.json`、安装包名、`about`、README、CHANGELOG、tag、Release 同步（发版步统一写入，见 `docs/roadmap.md`） |
| 皮肤（skin） | `paper`（纸页） / `ink`（墨夜） / `classic`（经典蓝） | 三套皮肤共用一套语义 token 名与组件契约，各自自带明暗，只换 Global 取值不换布局；`classic` 为硬朗边缘（v0.1.2） |
| 外观模式（mode） | `system`（默认） / `light` / `dark` | DOM 双属性 `data-skin × data-mode`；解析结果 `data-theme` 由唯一首帧解析层给出 |
| 两层设计 token | Global / Semantic，组件只消费 `--ts-*` | 落盘 `DESIGN.md` + `apps/desktop/src/renderer/src/theme/tokens.css`，再桥接到 `--tylina-*` |
| 原创品牌图标（自有资产） | `type-story-mark.svg` / `type-story-{16,32,48,64,128,256}.png` / `type-story.ico` | 原创 SVG 母版，生成脚本 `scripts/typestory/generate-brand-icons.mjs`，不基于任何现成产品图标 |
| 功能图标库 | Lucide (ISC) v1.98.0，41 枚 SVG | `apps/desktop/src/renderer/src/assets/icons/lucide/`，统一 24×24 网格、stroke-width 1.75；许可见 `NOTICE.md` 与 `third_party/lucide/LICENSE` |
| 样式包 | `.typstyle` | 样式包统一扩展名；本轮仅命名，不实现 |

## 中文术语表（唯一中文口径）

> 下表冻结中文名。英文标识只作对照，写在「标识 / 英文」列或括号内，不得反过来用英文标识代替中文名（禁止「paper 皮肤」「classic 皮肤」这类中英混写）。

| 概念 | 冻结中文名 | 标识 / 英文 | 说明 |
|---|---|---|---|
| 产品中文名 | 叙页 | `TypeStory` | 与英文正式名并列，产物文件名仍用 `TypeStory` |
| 皮肤 · 纸页 | 纸页 | `paper` | 默认浅色观感偏纸感 |
| 皮肤 · 墨夜 | 墨夜 | `ink` | 默认深色观感偏墨色 |
| 皮肤 · 经典蓝 | 经典蓝 | `classic` | 硬朗边缘：圆角 ≤ 2px、1px 实描边、无发散阴影、0ms 动效 |
| 外观模式 · 跟随系统 | 跟随系统 | `system` | 默认模式，运行中跟随系统深浅色 |
| 外观模式 · 浅色 | 浅色 | `light` | 显式覆盖系统 |
| 外观模式 · 深色 | 深色 | `dark` | 显式覆盖系统 |
| 七个 Ribbon 选项卡 | 文件 / 开始 / 插入 / 布局 / 引用 / 审阅 / 视图 | `file` / `home` / `insert` / `layout` / `references` / `review` / `view` | 名称与顺序冻结；「文件」进入 Backstage；不新增选项卡 |
| Backstage 四页 | 信息 / 另存为 / 导出 / 更改文件类型 | `info` / `save-as` / `export` / `change-type` | 位置与归属见 `docs/backstage-slots.md` |
| 单文件文档容器 | `.typk` 单文件文档 | `.typk` | 用户可见交付永远是一个文件，禁用文件夹形态 |
| 编辑面 | 编辑面 | — | 直接覆盖在真实 Typst 编译页面上的可交互层 |
| 能力面 | 能力面 | — | 图纸 A：Typst 语法能表达的全部能力，台账见 `docs/capability-map.md` |
| 语法补丁 | 语法补丁 | `SourceCommandPlan` | 任何界面操作唯一写回形式，不维护第二份富文本模型 |
| 增量重编译 | 增量重编译 | — | 语法补丁落盘后只重编译受影响范围并刷新编辑面 |
| 按钮态回显 | 按钮态回显 | `inspectTypstTextContext` | 按钮 / 下拉 / 浮层的选中态与数值由 Typst 源码反查，不从 UI 模型反推 |
| 白名单原子 | 已启用 · 白名单批准 | `TYPESTORY_FEATURE_WHITELIST` | 台账见 `docs/feature-atoms.md`，单一真源 `typestory-feature-registry.ts` |
| 隔离原子 | 隔离 · 未启用 | — | 未获白名单批准；在全部挂载点注册点为 0 |
| 挂载点 | 挂载点 | `mountPoints` | 判定隔离原子是否被渲染的 12 处注册位置 |
| 更新清单 | 更新清单 | `latest.json` | 只走 Release 资产通道，不放分支文件 |
| 图纸拼图判据 | 图纸拼图判据 | — | 规格上位集 = Typst 语法能力面（图纸 A）∩ Word 交互范式（图纸 B） |
| 富错误诊断 | 富错误诊断 | — | 可读中文诊断、保留上一帧页面、仍可继续输入 |
| 功能原子 / 界面原子 | 功能原子 / 界面原子 | 注册表 / `docs/ui-atoms.md` | 同一能力禁止两套实现；新控件先查原子台账再决定挂接或新建 |
| 源码入口层 | 高级 / 需要时 | — | 源码只以「高级 / 需要时」入口可达，普通用户默认路径不接触源码 |
| 导航窗格 | 导航窗格 | — | 「视图」选项卡中的大纲 / 页面缩略图集合位置（Word 视图范式） |
| 页面缩略图 | 页面缩略图 | — | 页面级缩略预览，与大纲共用导航位置 |
| 人工验收清单 | 人工验收清单 | — | `README.md` §9，编号 J / K / L / M / N / O，始终中文，状态只写「待用户补验」或实测说明 |

## 口径规则（五个中文活文件共用）

1. **五个中文活文件**：`README.md`、`CHANGELOG.md`、`docs/roadmap.md`、`docs/naming.md`、Release notes 摘要（`scripts/typestory/release-manifest.mjs` 的 `highlights`）。中文维护的改动只落在这五处。
2. **同一概念只用冻结中文名**：英文标识只放括号或「标识 / 英文」列；五个文件内不得中英混用、不得术语漂移（禁用别名见下节）。
3. **人工验收清单始终中文**：`README.md` §9 的每一条验收项用中文写，状态只写「待用户补验」或对应实测说明；Agent 不得代填人工验收结果。
4. **不回头批量翻译**：历史已发布版本的技术文档、英文提交信息、历史 Release notes 原文保持原样；`docs/` 英文技术文档不全量译中文；不做每轮双语同步。
5. **新增术语先进本表**：新概念先在「中文术语表」登记冻结中文名，再落进文档与代码。

## 禁用的术语漂移（禁用别名）

- 禁用「浅色模式」「深色模式」「跟随系统模式」：外观模式一律写「浅色」「深色」「跟随系统」。
- 禁用「paper 皮肤」「ink 皮肤」「classic 皮肤」「纸页皮肤」「墨夜皮肤」「经典皮肤」：皮肤一律写「纸页」「墨夜」「经典蓝」，标识放进括号或标识列。
- 禁用把「白名单原子」写成「白名单条目」、「隔离原子」写成「禁用原子」、「挂载点」写成「接入点」、「更新清单」写成「更新文件」或「变更清单」。
- 禁用「大纲面板」代替「导航窗格」；禁用「缩略图视图」代替「页面缩略图」。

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
