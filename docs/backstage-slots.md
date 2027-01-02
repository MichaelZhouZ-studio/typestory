# Backstage 位置骨架与资料资产（v0.1.2 P0-6 / P0-7）

Backstage（文件选项卡之后的全屏面板）在本轮只摆**位置骨架**：
导航项 + 分组容器 + 空态说明 + 台账条目。
**位置 ≠ 假按钮**：不渲染成可交互按钮、不弹"尚未实现"、不把内部调试文案写到产品界面；
视觉上明确"待接入"，某轮功能落地时再点亮该位置。实现见 `ShellSkeleton.tsx` 的 `BACKSTAGE_PAGES`。

## 1. 四页位置台账

| 页 | 位置 | 归属轮次 | 判据结论 | 状态 |
|---|---|---|---|---|
| 信息 | 属性（只读文档信息） | v0.1.3 | ①可表达（`.typk` 元数据）②Word 信息页有位置 ③不冲突（不写第二模型） | 骨架占位 |
| 信息 | 保护文档 | v0.1.8 | ③与单文件/语法真源冲突（密码/权限不是 Typst 语法对象）→ 审阅线复核 | 骨架占位 |
| 信息 | 检查文档 | v0.1.8 | 可表达为源码级检查，归审阅/检查线 | 骨架占位 |
| 信息 | 版本历史记录 | v0.2.x 特色线 | 非基础编辑必需；单文件历史需另设方案 | 骨架占位 |
| 信息 | 管理文档（未保存更改 / 恢复） | v0.1.5 | ④基础编辑体验必需 | 骨架占位 |
| 另存为 | 位置列表 | v0.1.3 | ③目录选择器不得作为普通用户默认打开方式；仅通过 `.typk` 单文件选择 | 骨架占位 |
| 另存为 | 文件名 | v0.1.3 | 随 `.typk` 保存回写同一文件 | 骨架占位 |
| 另存为 | 文件类型下拉 | v0.1.3（`.typk`）；`Word 文档 (*.docx)` → v0.1.6 | v0.1.4 不能实现清单给出其余类型理由 | 骨架占位 |
| 另存为 | 保存 | v0.1.3 | 单文件原子替换 | 骨架占位 |
| 导出 | 创建 PDF/XPS 文档 | **v0.1.5 点亮**（阶段二导出体验收口）：打开既有导出对话框（`openExportTool` 经 Ribbon 唯一命令通路 → `ExportToolModal`）；Word 范式：Backstage 随之关闭；快速导出自动序号不静默覆盖，草稿映射不污染原 `.typk` | XPS 仍在 v0.1.4 不能实现清单；显式目标路径的覆盖确认由系统对话框承担，`nativeDialogVerified=false` 人工项如实保留 | **已点亮（data-owner v0.1.5）** |
| 导出 | 更改文件类型 | v0.1.6 | docx 导出为交换格式，非编辑格式 | 骨架占位 |
| 更改文件类型 | 文档文件类型（`Word 文档 (*.docx)`） | v0.1.6 | ①需要 docx 转换器；③仅作导出交换 | 骨架占位 |
| 更改文件类型 | 其他文件类型（`.doc` / `.odt` / `.dotx` / `.rtf` / `.mht` / 纯文本 / `.xps`） | v0.1.4 不能实现清单 | ①Typst 无这些目标；③不得引入第二富文本模型硬做 | 骨架占位 |
| 更改文件类型 | 另存为 | v0.1.3 | 同"另存为/保存" | 骨架占位 |

导航栏的 `新建 / 打开 / 保存 / 打印 / 账户 / 选项` 同属文档生命周期与服务类入口，
本轮仅以 `aria-disabled` 占位文本呈现，不是按钮。

## 2. 为什么不是假按钮（硬约束的证据）

- 每个占位是 `<div aria-disabled="true" data-testid="ts-backstage-slot">` / `<span aria-disabled="true">`，不是 `<button>` / `<a>`，无 `onClick`。
- 只有一个真实按钮：`返回文档`（关闭 Backstage），以及顶部 7 个 Ribbon 选项卡（底座已有行为）。
- 门禁 `verify-shell-ssr` 断言：四页位置齐全（`ts-backstage-page-info/save-as/export/change-type`），
  容器内不存在 `<button>`（除关闭键），每个 slot 都带 `data-owner`（归属轮次）。

## 3. 资料资产（只登记，不实现）

| 资产名 | 类别 | 来源 / 参考 | 用途（未来） | 触发条件 | 归属轮次 | 状态 |
|---|---|---|---|---|---|---|
| 内置 AI 对话框 | 对话框 / 助手 | 产品规划；接口形态参考底座 `workspaceAgent` 通道（仅登记，不接线） | 在编辑器内提供写作助手对话，所有结果仍落为 Typst 语法补丁 | 仅当单文件真源与权限边界确认后 | 待定（特色线逐条确认） | **资料已登记 · 未实现** |
| API 接口 | 运行时可编程接口 | 产品规划：本地 HTTP / IPC 桥，仅暴露"读源码 / 提交语法命令 / 编译状态"三类能力 | 外部工具驱动 TypeStory | 仅当权限模型（仅本机回环、默认关闭）确认后 | 待定（特色线逐条确认） | **资料已登记 · 未实现** |

**接口约定与权限边界（文字资料）**：

- 约定：请求体只允许「Typst 源码文本 + 选区偏移 + 命令」，结果仍是 `SourceCommandPlan`；
  不暴露第二份富文本模型，不允许直接改写编译产物。
- 权限：默认关闭；仅绑定 `127.0.0.1`；不发起外部网络请求；不落密钥/token；需用户显式开启。
- 明确**没有**：空壳命令、占位 API、隐藏假入口、新依赖、密钥或网络请求配置。

### 稳定版更新入口（v0.1.4 只登记不实现）

- 资料资产新增登记：**应用内「检查更新」入口 + 跳转官网下载最新版**，归属 **v0.1.10 办公收尾层 / 1.0.0 可推广版**，状态「入口已预留 / 实现方案待逐条确认」。
- 与既有 `updates/latest.json` 区分：后者是 release 资产通道的**清单通道**（已上线 v0.1.3/v0.1.4），本项面向用户的入口与官网链接**本轮不铺开实现**，无空壳命令、占位 API 或隐藏假入口。

### v0.1.3 位置点亮状态（单文件交付轮）

| 页 | 位置 | 状态 | 实测证据 |
|---|---|---|---|
| 信息 | 属性 | **已点亮**（只读文档信息） | `ts-backstage-info-properties`：显示文档名、typst-version、包/字体数、同步状态；数据来自 `typestoryPackage.getActive()` |
| 另存为 | 位置列表 | **已点亮**（仅选 `.typk` 单文件） | `ts-backstage-action-save-as-locations` → `pickOpen()` 原生 `.typk` 选择器 → `typestory:open-typk-path`（`nativeDialogVerified=false`） |
| 另存为 | 文件名 | **已点亮**（只读显示当前 `.typk` 文件名） | `ts-backstage-action-save-as-file-name` |
| 另存为 | 文件类型 | **已点亮**（唯一 `.typk` 选项，无假类型） | `ts-backstage-action-save-as-file-type` |
| 另存为 | 保存 | **已点亮**（原子写回同一 `.typk`） | `ts-backstage-action-save-as-save` → `typestoryPackage.save()` + 写后读回校验 |
| 更改文件类型 | 另存为 | **已点亮**（另存为 `.typk`） | `ts-backstage-action-change-type-save-as` → `pickSaveAs()` + `saveAs()` |
| 信息其余 4 项 / 导出更改文件类型 1 项 / 更改文件类型 2 项 | — | 仍 `aria-disabled` 占位、`data-owner` 不变（v0.1.5 点亮导出「创建 PDF/XPS 文档」后：`placeholders:6, unownedFunctionalButtons:0, slots:7, slotsWithoutOwner:0, litSlots:6, pages:4`） | E2E backstage 断言同步（`electron-runtime-e2e.mjs`） |

**资料资产两项复核（v0.1.3）**：内置 AI 对话框 / API 接口仍为「资料已登记 · 未实现」，无空壳命令、占位 API、隐藏假入口、新依赖、密钥或网络请求配置。

### v0.1.2 收尾确认（阶段二 commit 时复核）

- **资料资产两项（内置 AI 对话框 / API 接口）复核**：均停留在「资料已登记 · 未实现」状态——
  产品代码中不存在其任何接线（全仓无 `workspaceAgent` 调用面之外的 AI 对话框组件、无本地 HTTP/IPC 桥监听代码、
  无相关依赖项变化）；两者的接口约定与权限边界仅以本文档文字登记，触发条件未满足，不进入实现。
- **「无空壳」断言确认**：门禁 `verify-shell-ssr` 断言四页位置齐全（`ts-backstage-page-info/save-as/export/change-type`）、
  容器内无 `<button>`（除「返回文档」）、每个 slot 带 `data-owner`；E2E 复核 Backstage 打开后
  无可交互假按钮、无内部调试文案（"TODO"/"placeholder" 等不出现于产品界面）。
  「待接入」文案与 `aria-disabled` 占位属位置标注，不是隐藏功能入口。

## 4. 与 roadmap 的对应

- v0.1.3：属性、打开/保存位置、`.typk` 单文件全生命周期（硬红线）。
- v0.1.5：管理文档（未保存更改）。
- v0.1.6：docx 类型与导出。
- v0.1.8：保护/检查、审阅线。
- v0.1.4：不能实现清单（XPS、.doc/.odt/.dotx/.rtf/.mht/纯文本）、OneDrive/共享/复制链接等云端协作类复核。

## v0.1.6 步骤 3 复核

- Backstage 四页与「选项」在本轮**未新增点亮项**：`backstage-*` / `save-as-*` / `change-type-save-as` / `info-properties` / `export-create-pdf-xps` 均为「已接通 · 不产生语法补丁」，不计入点亮率。
- 表设计 / 表布局仍只在真实表格上下文出现、离表收起，方案待用户确认；本轮未接功能。
- 顶栏皮肤 / 模式快捷切换仍在 Backstage「选项」内可达，顶栏不恢复外观控件。
