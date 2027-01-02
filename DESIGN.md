# TypeStory（叙页）设计系统 v0.1.2

> 本文件是 TypeStory 自有视觉契约（BSL 1.1）。两层 token + 三套皮肤 × 三种模式；
> 组件只认语义 token，不写色值；切皮肤/切模式只换变量值，样式表与组件树一行不动。

## 1. 两层 token

实际落盘：`apps/desktop/src/renderer/src/theme/tokens.css`；组件消费见 `apps/desktop/src/renderer/src/shell/shell.css`。

- **Global 层（`:root`）**：原始尺度，只被 Semantic 层引用，组件不直接消费。
  - 灰阶 10 级 `--ts-gray-0` … `--ts-gray-9`（白 → 暖/中性深炭）；
  - 品牌 16 级 `--ts-brand-0` … `--ts-brand-15`（墨蓝主锚 `--ts-brand-9` = `#284986`）；
  - 4px 递增间距 `--ts-space-1` … `--ts-space-12`（4px → 48px）；
  - 字阶 `--ts-text-xs` … `--ts-text-2xl`（11/12/13/14/16/20/24px）、行高与字重；
  - 圆角 `--ts-radius-xs/sm/md/lg/full`、阴影 `--ts-shadow-1/2/3`、动效 `--ts-ease-standard` / `--ts-duration-fast/normal`。
- **Semantic 层（`html[data-skin][data-theme]`）**：`background` / `foreground` / `card` / `popover` / `primary` / `secondary` / `muted` / `accent` / `border` / `ring` / `destructive` 及全部 `-foreground` 配对，另有 6 级表面 `--ts-surface-1..6` 与状态映射。
- **桥接层**：同一选择器内把 `--ts-*` 映射到 Tylina 既有 `--tylina-*` 变量，编辑面外观随皮肤/模式变化；不触碰编译通路、字体加载或文档模型。

## 2. 三套皮肤 × 三种模式

| 皮肤 | 气质 | light | dark |
|---|---|---|---|
| `paper`（纸页，默认） | 微暖米白 / 中性灰阶、发丝边框、单一墨蓝强调色，书写气质 | `#f7f5f0` 底 + `#24221e` 字 + `#284986` 强调 | `#1c1b18` 底 + `#f3f2ef` 字 + `#8bafe0` 强调 |
| `ink`（墨夜） | 中性冷灰 / 黑白高精度、几何无衬线、克制动效，科技极简 | `#ffffff` 底 + `#111318` 字 + `#14274d` 强调 | `#0d0f12` 底 + `#f4f6f8` 字 + `#adc7eb` 强调 |
| `classic`（经典蓝，v0.1.2） | Word 2019/2020 经典蓝皮的硬朗边缘：直角/极小圆角、1px 实描边、扁平实色块，蓝白灰紧凑 Ribbon | `#eef1f5` 底 + `#1b1f24` 字 + `#1b5a94` 强调 | `#1b1e23` 底 + `#e9ecf0` 字 + `#7cb2e8` 强调 |

- 模式：`system`（默认）/ `light` / `dark`。`system` 由 `matchMedia('(prefers-color-scheme: dark)')` 实时解析并跟随系统变化；显式 `light`/`dark` 覆盖系统且持久化、重启保持。
- DOM 两个独立属性 `data-skin × data-mode`，另设 `data-theme`（解析后的 `light|dark`）兼容底座既有 `html[data-theme]` 规则与 `color-scheme`。四组 Semantic 块键为 `[data-skin][data-theme]`。
- 三套皮肤共用同一套组件契约、同一布局、同一按钮集合。

### `classic` 硬朗边缘取值（逐项，只覆盖 Global 层尺度，不新增组件）

| 项 | 取值 | 说明 |
|---|---|---|
| 圆角 | `--ts-radius-xs: 0px`、`-sm: 1px`、`-md/-lg/-full: 2px` | 直角 / 极小圆角，无胶囊感 |
| 阴影 | `--ts-shadow-1: none`、`--ts-shadow-2/-3: 0 0 0 1px rgba(15,23,42,.16/.22)`、`--ts-shadow-raised: none` | 扁平无发散阴影，只用 1px 描边表达层级 |
| 动效 | `--ts-duration-fast: 0ms`、`--ts-duration-normal: 0ms` | 硬边状态切换，无过渡 |
| 状态 | 实色块：hover `--ts-accent`、active/pressed `--ts-primary`；tab 选中 `inset 0 -2px 0 var(--ts-primary)` + 1px 边框；`--tsBackstage` 无 `backdrop-filter` | 与 Word 经典蓝皮一致的硬边 hover/pressed/selected |
| 强调色 | 自取 `#1b5a94`（浅）/ `#7cb2e8`（深） | 不与微软品牌色逐值相同；不引入任何微软/Office/Fluent 资产 |
| 字体 / 图标 | 继续使用同一套系统字体栈与 Lucide 44 枚 | v0.1.2 阶段二新增 7 枚结构化按钮图标；v0.1.5 阶段二新增 copy / scissors / clipboard-paste 3 枚剪贴板图标 |
| 选择器耦合 | `html[data-skin='classic']` 仅覆盖尺度；语义值写在 `[data-skin='classic'][data-theme='light|dark']` | paper / ink 不受影响 |

### 对比度实测（WCAG AA ≥ 4.5:1）

对每组皮肤×解析外观的 9 组语义前景/背景配对计算相对亮度比：

| 组合 | 最低对比度 | 配对（最低项） | 结论 |
|---|---:|---|---|
| paper / light | 5.11:1 | `muted-foreground` / `muted` | PASS |
| paper / dark | 5.94:1 | `destructive-foreground` / `destructive` | PASS |
| ink / light | 6.25:1 | `muted-foreground` / `muted` | PASS |
| ink / dark | 7.03:1 | `muted-foreground` / `muted` | PASS |
| classic / light | 6.38:1 | `muted-foreground` / `muted` | PASS |
| classic / dark | 6.55:1 | `destructive-foreground` / `destructive` | PASS |

该计算已固化进 `scripts/typestory/verify-design-tokens.mjs`，在 `component.shell-ssr` 阶段自动复核。

## 3. 主题解析层单一真源与首帧无闪

- 唯一解析实现：`apps/desktop/src/renderer/src/theme/first-frame.js`。由 `apps/desktop/build-config/type-story-first-frame.mjs` 原样内联到 `index.html` 的 `<head>` 最前，并把其 SHA-256 写入 CSP `script-src`（不放宽为 `unsafe-inline`）。
- 同一文件把 `{ readPreference, resolve, apply }` 挂到 `globalThis.__typestoryTheme`；`packages/editor/src/app/color-theme-model.ts` 的 `applyColorTheme` 复用它写属性；`apps/desktop/src/renderer/src/theme/appearance.ts` 只订阅底座的 `tylina:color-theme-changed` 与皮肤变更事件，**不新增 matchMedia 监听、不新增第二套主题状态**。
- 持久化键只有一个模式键 `tylina.colorTheme`（底座设置 IPC 同步）与一个皮肤键 `typestory.skin`。
- 首帧不闪：窗口 `show: false` + 启动色按 `nativeTheme.shouldUseDarkColors` 选取（`paper` 浅 `#f7f5f0` / 深 `#14161a`）；`<head>` 内联脚本在首帧前打属性；`ready-to-show` 后等待 `document.fonts.ready`（600ms 上限兜底）再显示；`color-scheme` 与 `data-theme` 同步；切换时禁用过渡防闪。
- 原生窗口外观：`setColorTheme('system')` 令 `nativeTheme.themeSource = 'system'`，把外观交还 OS，不从前端钉死导致 WebView `prefers-color-scheme` 失效；显式 light/dark 时窗口、菜单、滚动条同步。

## 4. 图标资产（两层分开）

- **品牌图标（自有原创）**：母版 `apps/desktop/src/renderer/src/assets/brand/type-story-mark.svg`；由 `scripts/typestory/generate-brand-icons.mjs` 生成 `resources/brand/type-story-{16,32,48,64,128,256}.png`、`type-story.ico`（6 负载 PNG 编码 ICO）与 `type-story-social-preview.png`（1280×640）。意象为"折角页 + 叙事线 + 笔尖 + 两行文字"；不基于、不改造、不临摹 Word / Fluent / Tylina / Typewave 或任何现成产品图标，无微软商标或 Office logo。
- 候选与亮暗底预览：`docs/reports/icon-candidates-preview.html`（A 折角叙事页=本轮采用；B 墨夜笔尖；C 叠页叙事线）。
- **功能图标（单一宽松许可库）**：Lucide `lucide-static` v1.98.0 / v0.544.0（v0.1.5 新增 3 枚），ISC License；选中 44 枚 SVG 入库 `apps/desktop/src/renderer/src/assets/icons/lucide/`（v0.1.2 阶段二新增 table / image / link / sigma / list-tree / book-text / quote；v0.1.5 阶段二新增 copy / scissors / clipboard-paste），许可全文 `third_party/lucide/LICENSE`；统一 24×24 网格、stroke-width 1.75，由 `shell/LucideIcon.tsx` 单点渲染。

## 5. 参考落地对照表（仅借思路与规范，不复制受限制代码）

| 参考 | 核实来源 | 落实在本轮的做法 |
|---|---|---|
| Fluent 2 | Microsoft Learn《在模型驱动应用程序中使用现代主题》16-slot 调色板；Fluent 2 Design Tokens 参考（16 级 BrandVariants、`createLightTheme` / `createDarkTheme`、Hover/Pressed/Selected/Disabled 后缀、WCAG 4.5:1） | Global 16 级品牌色阶 + 4 组 Semantic 明暗映射；按钮 hover/active/pressed/focus/disabled 状态后缀与对比度审计 |
| shadcn/ui | `https://ui.shadcn.com/docs/theming`（`:root` + `.dark` 覆盖、语义 `-foreground` 配对、radius 尺度） | `--ts-background`/`--ts-foreground` 等配对语义角色与同一组件契约 |
| next-themes (MIT) | GitHub README（`defaultTheme="system"`、`resolvedTheme`、`enableColorScheme`、`<head>` 注入脚本防闪、跨窗口同步） | 默认 `system`，区分 `data-mode`（偏好）与 `data-theme`（解析结果），`color-scheme` 同步原生控件，首帧脚本注入 |
| @loidolt/theme-tauri | npm / `https://theme.loidolt.space/patterns/desktop`（"system 交还 OS，不从页面钉死外观"；窗口启动隐藏、给启动色、等字体再显示） | `nativeTheme.themeSource='system'`；`show:false` + 启动色 + `document.fonts.ready` |
| awesome-design-md (MIT) | GitHub README（每站 `DESIGN.md` + `preview.html` + `preview-dark.html` 三件套） | 本 `DESIGN.md` + `docs/reports/icon-candidates-preview.html` 亮暗对照规格写法 |
| tauri-ui (MIT) | GitHub README（no startup flash / hidden until first paint、desktop-style text selection） | 窗口显示时序与外壳 `user-select: none`，编辑面文本选择保持底座行为 |

## 6. 视觉边界

- 只改 token 与外壳呈现；编辑面、编译通路、字体加载与文档模型不变。
- v0.1.4 下拉/浮层精修（`.tsRibbonSelect` / `.tsRibbonFontSearch`）：仅消费 `--ts-*` 语义变量，hover/focus-visible/active/disabled 四态与选中态回显统一；Fluent 2 / shadcn / Radix 仅借规范思路不复制代码；9 组合最低对比度 5.11:1（≥4.5:1），`classic` 0–2px 硬边不退化，唯一取色原子不回退。
- 7 个选项卡名称与顺序不变；Backstage 四页位置骨架中仅 `data-owner="v0.1.3"` 的位置点亮为真实操作，其余仍不可交互占位；除文本段落按钮（v0.1.1）、结构化元素按钮（v0.1.2 阶段二）与页面级 5 控件（v0.1.3 阶段二，复用同一 `--ts-*` token 与 `.tsRibbonField` 呈现，不引入第二套 CSS 排版引擎）外不新增功能按钮。
- 外壳骨架态四项症状已消除：无巨大衬线标题、无重复右上角标题、无虚线占位框、无内部调试文案；改以发丝分隔、6 级表面、统一字阶与 4px 间距节奏。
