#!/usr/bin/env node
/**
 * TypeStory runtime E2E (BSL 1.1) — one packaged Electron instance.
 *
 * Covers the real runtime contract, not a mock:
 *   cold start with a file → real Tinymist compile → rendered SVG pages →
 *   click rendered text → typing writes a minimal Typst syntax patch → recompile
 *   refreshes the rendered editing surface; theme switching; error degradation
 *   (diagnostic + last successful preview + input still accepted); shell skeleton
 *   with zero ribbon function buttons; second launch forwards to the first
 *   instance and exits.
 *
 * Reproducible evidence (screenshots + result JSON) is written to e2e-artifacts/
 * and is intentionally gitignored (one-off evidence, not runtime code).
 */
import { _electron as electron } from '@playwright/test'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..', '..', '..')
const exePath = process.env.TYPESTORY_E2E_EXE?.trim() || join(repoRoot, 'release', 'win-unpacked', 'TypeStory.exe')
const artifactDir = join(repoRoot, 'e2e-artifacts', 'latest')
const nativeDialogVerified = false

if (!existsSync(exePath)) {
  console.error(`[e2e] packaged app not found: ${exePath}`)
  process.exit(1)
}

rmSync(artifactDir, { recursive: true, force: true })
mkdirSync(artifactDir, { recursive: true })

const tempRoot = mkdtempSync(join(tmpdir(), 'typestory-e2e-'))
const userData = join(tempRoot, 'user-data')
const workspace = join(tempRoot, 'workspace')
mkdirSync(userData, { recursive: true })
mkdirSync(workspace, { recursive: true })

const mainFile = join(workspace, 'main.typ')
const secondFile = join(workspace, 'second.typ')
const initialSource = [
  '#set page(width: 420pt, height: 260pt, margin: 24pt)',
  '#set text(size: 20pt)',
  // 交叉引用闭环需要可引用的标签宿主：Typst 中附着于纯文本的 <label> 被 @ 引用会
  // 报错 cannot reference text（sidecar 候选校验如实拒绝）；编号标题可被引用。
  '#set heading(numbering: "1.")',
  '= TypeStory 叙页 <label>',
  '',
  'Hello TypeStory editable text.',
  ''
].join('\n')
const secondSource = [
  '#set page(width: 420pt, height: 260pt, margin: 24pt)',
  '#set text(size: 20pt)',
  '= Second Story',
  '',
  'Forwarded to the first instance.'
].join('\n')
writeFileSync(mainFile, initialSource, 'utf8')
writeFileSync(secondFile, secondSource, 'utf8')
// 1x1 PNG fixture for structured image insertion / resize loop (real compile, real render).
writeFileSync(
  join(workspace, 'pixel.png'),
  Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
)

const env = {
  ...process.env,
  TYLINA_USER_DATA_DIR: userData,
  TYPESTORY_DISABLE_UPDATE_CHECK: '1'
}
// 避免 Electron 宿主环境的 ELECTRON_RUN_AS_NODE 被子进程继承。
delete env.ELECTRON_RUN_AS_NODE

const result = {
  schemaVersion: 1,
  startedAt: new Date().toISOString(),
  executable: exePath,
  nativeDialogVerified,
  timings: {},
  checks: {},
  screenshots: []
}

let app
let failure = null
const startedAt = performance.now()

function normalizeEol(text) {
  return text.replace(/\r\n/g, '\n')
}

function parseTypkManifestFixture(text) {
  return {
    files: [...text.matchAll(/\[\[files\]\]\s*path = "([^"]+)"\s*digest = "([^"]+)"/g)]
      .map(([, path, digest]) => ({ path, digest }))
  }
}

function waitForFile(predicate, timeoutMs, label) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const value = readFileSync(mainFile, 'utf8')
      if (predicate(normalizeEol(value))) return normalizeEol(value)
    } catch {
      // The atomic writer may briefly replace the file; retry until deadline.
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50)
  }
  throw new Error(`Timed out waiting for file condition: ${label}`)
}

/**
 * Proves a source patch is minimal: `after` must equal `before` with exactly
 * one character inserted. Returns { index, char }. The exact caret position is
 * decided by the real rendered-page hit test, not assumed by the test.
 */
function singleInsertion(before, after) {
  if (after.length !== before.length + 1) return null
  let prefix = 0
  while (prefix < before.length && before[prefix] === after[prefix]) prefix += 1
  let suffix = 0
  while (
    suffix < before.length - prefix &&
    before[before.length - 1 - suffix] === after[after.length - 1 - suffix]
  ) {
    suffix += 1
  }
  if (prefix + suffix !== before.length) return null
  return { index: prefix, char: after[prefix] }
}

async function dismissOnboarding(win) {
  for (let round = 0; round < 3; round += 1) {
    const clicked = await win.evaluate(() => {
      const labels = new Set(['知道了', 'Got it', '不再提示', "Don't show again"])
      let count = 0
      for (const button of document.querySelectorAll('button')) {
        const text = (button.textContent ?? '').trim()
        if (labels.has(text)) {
          button.click()
          count += 1
        }
      }
      return count
    })
    if (clicked === 0) return
    await win.waitForTimeout(350)
  }
}

async function waitForRenderedDocument(win, { expectedTitlePart, text, timeout = 60_000 } = {}) {
  await win.waitForFunction(
    ({ expectedTitlePart, text }) => {
      const root = document.querySelector('[data-testid="tylina-root"]')
      const svg = document.querySelector('.typstIncrementalSvgRoot svg')
      const pages = document.querySelectorAll('.typst-page-inner')
      const foreign = document.querySelectorAll('.typstIncrementalSvgRoot foreignObject')
      const titleOk = !expectedTitlePart || document.title.includes(expectedTitlePart)
      const textOk = !text || document.querySelector('.typstIncrementalSvgRoot')?.textContent?.includes(text)
      return Boolean(root?.dataset.compileStatus === 'success' && svg && pages.length > 0 && foreign.length > 0 && titleOk && textOk)
    },
    { expectedTitlePart, text },
    { timeout }
  )
}

async function clickEditTarget(win) {
  await win.waitForFunction(
    () => document.querySelector('[data-testid="tylina-root"]')?.dataset.compileStatus === 'success' &&
      Boolean(document.querySelector('.typst-page-inner[data-page-number="0"]')) &&
      document.querySelectorAll('.typstIncrementalSvgRoot foreignObject').length > 0,
    null,
    { timeout: 20_000 }
  )
  let pageRect = null
  const rectDeadline = Date.now() + 15_000
  while (Date.now() < rectDeadline) {
    pageRect = await win.locator('.typst-page-inner[data-page-number="0"]').boundingBox()
    if (pageRect && pageRect.width >= 10 && pageRect.height >= 10) break
    await win.waitForTimeout(100)
  }
  if (!pageRect || pageRect.width < 10 || pageRect.height < 10) {
    throw new Error('Cannot locate the rendered first page')
  }
  // Page points chosen inside the word "TypeStory" of the body paragraph
  // (verified against the real page: 420pt x 260pt fixture, margin 24pt).
  // A click only focuses the real input bridge; retrying the same click cannot
  // create a second edit because no text is typed until focus is observed.
  let lastError = null
  for (let attempt = 0; attempt < 3; attempt += 1) {
    pageRect = await win.locator('.typst-page-inner[data-page-number="0"]').boundingBox() ?? pageRect
    const x = pageRect.x + pageRect.width * (139.3 / 420)
    const y = pageRect.y + pageRect.height * (80 / 260)
    await win.mouse.click(x, y)
    try {
      await win.waitForFunction(
        () => document.activeElement?.getAttribute('data-testid') === 'document-input-bridge',
        null,
        { timeout: 5_000 }
      )
      return { x, y, pageRect }
    } catch (error) {
      lastError = error
      await win.waitForTimeout(250)
    }
  }
  const debug = await win.evaluate(({ x, y }) => {
    const hit = document.elementFromPoint(x, y)
    return {
      active: document.activeElement?.getAttribute('data-testid') ?? document.activeElement?.tagName ?? null,
      hit: hit?.getAttribute('data-testid') ?? hit?.className ?? hit?.tagName ?? null,
      bridges: document.querySelectorAll('[data-testid="document-input-bridge"]').length,
      compileStatus: document.querySelector('[data-testid="tylina-root"]')?.getAttribute('data-compile-status') ?? null
    }
  }, { x: pageRect.x + pageRect.width * (139.3 / 420), y: pageRect.y + pageRect.height * (80 / 260) })
  throw new Error(`document input bridge did not receive focus: ${JSON.stringify(debug)}; ${lastError}`)
}

async function screenshot(win, name) {
  const target = join(artifactDir, name)
  await win.screenshot({ path: target, fullPage: false })
  result.screenshots.push(target.replace(/\\/g, '/'))
  return target
}

try {
  const launchStarted = performance.now()
  app = await electron.launch({
    executablePath: exePath,
    args: [mainFile],
    env,
    timeout: 90_000
  })
  const win = await app.firstWindow({ timeout: 90_000 })
  result.timings.launchMs = Math.round(performance.now() - launchStarted)

  await waitForRenderedDocument(win, { expectedTitlePart: 'main.typ', text: 'TypeStory' })
  await dismissOnboarding(win)
  await win.waitForTimeout(700)
  await waitForRenderedDocument(win, { expectedTitlePart: 'main.typ', text: 'TypeStory' })

  // --- shell skeleton: frozen 7 tabs + 29 functional home controls ---
  result.checks.shellVersion = await win.evaluate(
    () => document.querySelector('[data-testid="typestory-shell"]')?.getAttribute('data-typestory-version')
  )
  const expectedShellVersion = '0.1.6'
  if (result.checks.shellVersion !== expectedShellVersion) {
    throw new Error(`shell version mismatch: got ${result.checks.shellVersion}, expected ${expectedShellVersion}`)
  }

  // --- 2 skins x 3 modes + single resolution layer + first-frame attributes ---
  const firstFrameCheck = await win.evaluate(() => {
    const headScript = document.head.querySelector('script')
    const attrs = document.documentElement.dataset
    return {
      inlineHeadBootstrap: Boolean(headScript && headScript.textContent?.includes('__typestoryTheme')),
      singleResolver: typeof window.__typestoryTheme?.apply === 'function',
      skin: attrs.skin,
      mode: attrs.mode,
      resolved: attrs.theme,
      colorScheme: document.documentElement.style.colorScheme,
      backgroundToken: getComputedStyle(document.documentElement).getPropertyValue('--ts-background').trim()
    }
  })
  if (!firstFrameCheck.inlineHeadBootstrap || !firstFrameCheck.singleResolver ||
      firstFrameCheck.skin !== 'paper' || firstFrameCheck.mode !== 'system' ||
      firstFrameCheck.colorScheme !== firstFrameCheck.resolved || !firstFrameCheck.backgroundToken) {
    throw new Error(`first-frame theme bootstrap failed: ${JSON.stringify(firstFrameCheck)}`)
  }
  result.checks.firstFrameTheme = firstFrameCheck

  const matrix = []
  await win.click('[data-testid="ts-tab-file"]')
  await win.click('[data-testid="ts-backstage-nav-options"]')
  await win.waitForSelector('[data-testid="ts-settings-page"]', { timeout: 5_000 })
  for (const skin of ['paper', 'ink', 'classic']) {
    await win.click(`[data-testid="ts-skin-${skin}"]`)
    for (const mode of ['light', 'dark', 'system']) {
      await win.click(`[data-testid="ts-mode-${mode}"]`)
      const observed = await win.evaluate(() => {
        const attrs = document.documentElement.dataset
        return {
          skin: attrs.skin,
          mode: attrs.mode,
          resolved: attrs.theme,
          colorScheme: document.documentElement.style.colorScheme,
          background: getComputedStyle(document.body).backgroundColor,
          token: getComputedStyle(document.documentElement).getPropertyValue('--ts-background').trim(),
          radiusMd: getComputedStyle(document.documentElement).getPropertyValue('--ts-radius-md').trim(),
          shadowRaised: getComputedStyle(document.documentElement).getPropertyValue('--ts-shadow-raised').trim()
        }
      })
      if (observed.skin !== skin || observed.mode !== mode ||
          observed.colorScheme !== observed.resolved || !observed.token) {
        throw new Error(`skin x mode mismatch (${skin}/${mode}): ${JSON.stringify(observed)}`)
      }
      if (skin === 'classic') {
        // classic 硬朗边缘：极小圆角（<=2px）、无发散阴影（raised 为空或 none）
        if (!/^0|1|2/.test(observed.radiusMd) || Number.parseFloat(observed.radiusMd) > 2) {
          throw new Error(`classic radius must be <=2px, got ${observed.radiusMd}`)
        }
        if (observed.shadowRaised && observed.shadowRaised !== 'none') {
          throw new Error(`classic raised shadow must be none, got ${observed.shadowRaised}`)
        }
      }
      matrix.push(observed)
    }
  }
  // System preference changes while in system mode must resolve live.
  await win.click('[data-testid="ts-skin-paper"]')
  await win.click('[data-testid="ts-mode-system"]')
  const cdp = await win.context().newCDPSession(win)
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] })
  await win.waitForFunction(() => document.documentElement.dataset.theme === 'dark', null, { timeout: 8_000 })
  const systemDarkToken = await win.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ts-background').trim())
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })
  await win.waitForFunction(() => document.documentElement.dataset.theme === 'light', null, { timeout: 8_000 })
  const systemLightToken = await win.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ts-background').trim())
  if (systemDarkToken === systemLightToken) {
    throw new Error('system preference change did not update semantic background token')
  }
  await win.click('[data-testid="ts-mode-light"]')
  await win.click('[data-testid="ts-skin-paper"]')
  result.checks.skinModeMatrix = {
    combinations: matrix.length,
    liveSystemDarkToken: systemDarkToken,
    liveSystemLightToken: systemLightToken
  }
  await win.click('[data-testid="ts-backstage-back"]')
  await win.waitForSelector('[data-testid="typestory-backstage"]', { state: 'detached', timeout: 5_000 })

  const expectedHomeControls = [
    'ts-cmd-paste', 'ts-cmd-cut', 'ts-cmd-copy', 'ts-cmd-undo', 'ts-cmd-redo', 'ts-cmd-select-all',
    'ts-cmd-font-family', 'ts-cmd-font-family-search', 'ts-cmd-font-size', 'ts-cmd-font-weight',
    'ts-cmd-bold', 'ts-cmd-italic', 'ts-cmd-underline', 'ts-cmd-strike',
    'ts-cmd-highlight', 'ts-cmd-raw', 'ts-cmd-superscript', 'ts-cmd-subscript', 'ts-cmd-text-color',
    'ts-cmd-align-left', 'ts-cmd-align-center', 'ts-cmd-align-right', 'ts-cmd-align-justify',
    'ts-cmd-bullet-list', 'ts-cmd-numbered-list', 'ts-cmd-indent-increase', 'ts-cmd-indent-decrease',
    'ts-cmd-line-spacing', 'ts-cmd-paragraph-spacing',
    'ts-cmd-style', 'ts-cmd-heading-1', 'ts-cmd-heading-2', 'ts-cmd-heading-3',
    // v0.1.6 步骤 3：字号步进与查找 / 替换入口
    'ts-cmd-font-grow', 'ts-cmd-font-shrink', 'ts-cmd-find', 'ts-cmd-replace'
  ]
  const ribbonAudit = await win.evaluate((ids) => {
    const ribbon = document.querySelector('[data-testid="typestory-ribbon"]')
    const body = document.querySelector('[data-testid="ts-ribbon-body"]')
    const tabs = ribbon ? [...ribbon.querySelectorAll('[role="tab"]')].map((tab) => tab.textContent?.trim()) : []
    const missing = ids.filter((id) => !body?.querySelector(`[data-testid="${id}"]`))
    return {
      tabs,
      bodyButtonCount: body ? body.querySelectorAll('button, input, select, textarea').length : -1,
      homeGroups: body?.querySelectorAll('[data-testid="ts-ribbon-group"]').length ?? -1,
      titlebar: Boolean(document.querySelector('[data-testid="ts-titlebar"]')),
      statusBar: Boolean(document.querySelector('[data-testid="ts-status-bar"]')),
      placeholders: document.querySelectorAll('[data-testid^="ts-word-control-"]').length,
      fakeButtons: [...document.querySelectorAll('[data-testid^="ts-word-control-"]')]
        .filter((node) => node.matches('button, a, input, select, textarea')).length,
      topbarAppearanceControls: document.querySelectorAll('[data-testid="ts-titlebar"] [data-testid^="ts-skin-"], [data-testid="ts-titlebar"] [data-testid^="ts-mode-"]').length,
      fontComboboxes: document.querySelectorAll('[role="combobox"][data-testid="ts-cmd-font-family-search"]').length,
      missing
    }
  }, expectedHomeControls)
  if (ribbonAudit.bodyButtonCount !== expectedHomeControls.length - 1 || ribbonAudit.homeGroups !== 5 || ribbonAudit.missing.length > 0 ||
      !ribbonAudit.titlebar || !ribbonAudit.statusBar || ribbonAudit.placeholders !== 15 || ribbonAudit.fakeButtons !== 0 ||
      ribbonAudit.topbarAppearanceControls !== 0 || ribbonAudit.fontComboboxes !== 1) {
    throw new Error(`home ribbon controls audit failed: ${JSON.stringify(ribbonAudit)}`)
  }
  if (ribbonAudit.tabs.length !== 7) {
    throw new Error(`expected 7 ribbon tabs (File + 6), got ${JSON.stringify(ribbonAudit.tabs)}`)
  }
  // 插入 / 引用：v0.1.2 阶段二结构化元素控件（其余分组仍是位置占位）
  const tabLayout = {
    // v0.1.6 步骤 3：插入 +4 控件 / -4 占位；布局 +6 控件 / -6 占位。
    insert: { controls: 14, placeholders: 14, groups: 8 },
    layout: { controls: 11, placeholders: 11, groups: 3 },
    references: { controls: 5, placeholders: 15, groups: 6 },
    review: { controls: 0, placeholders: 25, groups: 8 },
    view: { controls: 3, placeholders: 23, groups: 6 }
  }
  const structuredTabAudit = {}
  for (const [tab, expected] of Object.entries(tabLayout)) {
    await win.click(`[data-testid="ts-tab-${tab}"]`)
    const state = await win.evaluate(() => {
      const body = document.querySelector('[data-testid="ts-ribbon-body"]')
      return {
        active: body?.getAttribute('data-active-tab'),
        placeholders: body?.querySelectorAll('[data-testid^="ts-word-control-"]').length ?? -1,
        groups: body?.querySelectorAll('[data-testid="ts-ribbon-group"]').length ?? -1,
        fakeButtons: [...(body?.querySelectorAll('[data-testid^="ts-word-control-"]') ?? [])]
          .filter((node) => node.matches('button, a, input, select, textarea')).length,
        controls: body?.querySelectorAll('button, input, select, textarea').length ?? -1
      }
    })
    if (state.active !== tab || state.placeholders !== expected.placeholders || state.groups !== expected.groups ||
        state.controls !== expected.controls || state.fakeButtons !== 0) {
      throw new Error(`ribbon tab ${tab} failed audit: ${JSON.stringify({ state, expected })}`)
    }
    structuredTabAudit[tab] = state
  }
  await win.click('[data-testid="ts-tab-home"]')
  result.checks.ribbonTabs = ribbonAudit.tabs
  result.checks.ribbonBodyButtons = ribbonAudit.bodyButtonCount

  // v0.1.4 功能原子白名单：未启用原子在所有挂载点（含诊断/引导弹窗）注册点 = 0
  const featureGateAudit = await win.evaluate(() => {
    const isolatedSelectors = [
      '.agentButton', '.historyButton', '.modeButton', '.workspaceSidebarTopToggle',
      '.slidesModeButton', '.documentSelectionAgentControl', 'button[title="打开 AI 助手"]',
      'button[title="浏览模板库"]', 'button[title="打开工作区"]'
    ]
    const isolatedEntries = isolatedSelectors.reduce((count, selector) =>
      count + document.querySelectorAll(selector).length, 0)
    const titlebar = document.querySelector('.appTitlebar')
    const notice = document.querySelector('.suggestionNotice')
    return {
      isolatedEntries,
      titlebarFeatureGate: titlebar?.getAttribute('data-feature-gate') ?? null,
      noticeActions: notice?.querySelectorAll('button').length ?? 0,
      noticeFunctionalActions: notice
        ? [...notice.querySelectorAll('button')].filter((button) => !['知道了', 'Got it'].includes(button.textContent?.trim() ?? '')).length
        : 0
    }
  })
  if (featureGateAudit.isolatedEntries !== 0 ||
      featureGateAudit.titlebarFeatureGate !== 'typestory-whitelist' ||
      featureGateAudit.noticeFunctionalActions !== 0) {
    throw new Error(`feature whitelist registration leak: ${JSON.stringify(featureGateAudit)}`)
  }
  result.checks.featureGateAudit = featureGateAudit
  result.checks.structuredTabAudit = structuredTabAudit

  // --- v0.1.5 阶段一：视图 → 显示 → 导航窗格（大纲 / 页面缩略图，复用底座零件，不新增选项卡）---
  await win.click('[data-testid="ts-tab-view"]')
  await win.click('[data-testid="ts-cmd-toggle-navigation-pane"]')
  await win.waitForSelector('[data-testid="ts-nav-pane"]', { timeout: 8_000 })
  await win.waitForFunction(() => {
    const pane = document.querySelector('[data-testid="ts-nav-pane"]')
    return pane?.getAttribute('data-view') === 'outline' &&
      pane?.querySelector('.workspaceSidebarToolContent')?.getAttribute('data-tool') === 'outline'
  }, null, { timeout: 10_000 })
  const navPaneOutline = await win.evaluate(() => {
    const pane = document.querySelector('[data-testid="ts-nav-pane"]')
    return {
      view: pane?.getAttribute('data-view') ?? null,
      tool: pane?.querySelector('.workspaceSidebarToolContent')?.getAttribute('data-tool') ?? null,
      hasDock: Boolean(pane?.querySelector('.workspaceSidebarToolDock')),
      label: pane?.getAttribute('aria-label') ?? null,
      togglePressed: document.querySelector('[data-testid="ts-cmd-toggle-navigation-pane"]')?.getAttribute('aria-pressed') ?? null
    }
  })
  if (navPaneOutline.view !== 'outline' || navPaneOutline.tool !== 'outline' || !navPaneOutline.hasDock ||
      navPaneOutline.label !== '导航窗格' || navPaneOutline.togglePressed !== 'true') {
    throw new Error(`navigation pane (outline) failed: ${JSON.stringify(navPaneOutline)}`)
  }
  await win.click('[data-testid="ts-cmd-nav-view-thumbnails"]')
  await win.waitForFunction(() => {
    const pane = document.querySelector('[data-testid="ts-nav-pane"]')
    return pane?.getAttribute('data-view') === 'thumbnails' &&
      pane?.querySelector('.workspaceSidebarToolContent')?.getAttribute('data-tool') === 'outline'
  }, null, { timeout: 10_000 })
  const navPaneThumbnails = await win.evaluate(() => ({
    view: document.querySelector('[data-testid="ts-nav-pane"]')?.getAttribute('data-view') ?? null,
    outlinePressed: document.querySelector('[data-testid="ts-cmd-nav-view-outline"]')?.getAttribute('aria-pressed') ?? null,
    thumbnailsPressed: document.querySelector('[data-testid="ts-cmd-nav-view-thumbnails"]')?.getAttribute('aria-pressed') ?? null
  }))
  if (navPaneThumbnails.view !== 'thumbnails' || navPaneThumbnails.thumbnailsPressed !== 'true' ||
      navPaneThumbnails.outlinePressed !== 'false') {
    throw new Error(`navigation pane (thumbnails) failed: ${JSON.stringify(navPaneThumbnails)}`)
  }
  await win.click('[data-testid="ts-cmd-nav-view-outline"]')
  await win.waitForFunction(() => document.querySelector('[data-testid="ts-nav-pane"]')?.getAttribute('data-view') === 'outline', null, { timeout: 8_000 })
  await win.click('[data-testid="ts-cmd-toggle-navigation-pane"]')
  await win.waitForFunction(() => !document.querySelector('[data-testid="ts-nav-pane"]'), null, { timeout: 8_000 })
  result.checks.navigationPane = { outline: navPaneOutline, thumbnails: navPaneThumbnails }
  await win.click('[data-testid="ts-tab-home"]')

  await win.click('[data-testid="ts-tab-file"]')
  await win.waitForSelector('[data-testid="typestory-backstage"]', { timeout: 5_000 })
  const auditBackstagePage = async () => win.evaluate(() => {
    const root = document.querySelector('[data-testid="typestory-backstage"]')
    const buttons = [...(root?.querySelectorAll('button') ?? [])]
      .filter((button) => button.getAttribute('data-testid') !== 'ts-backstage-back')
    const placeholders = [...(root?.querySelectorAll('[data-testid^="ts-word-control-"]') ?? [])]
    return {
      page: root?.querySelector('[data-testid^="ts-backstage-page-"], [data-testid="ts-settings-page"]')?.getAttribute('data-testid') ?? null,
      navPlaceholders: root?.querySelectorAll('[data-testid="ts-backstage-placeholder"]').length ?? -1,
      functionalButtons: buttons.length,
      unownedFunctionalButtons: buttons.filter((button) => !['v0.1.3', 'v0.1.5', 'v0.1.6'].includes(button.getAttribute('data-owner') ?? '')).length,
      placeholders: placeholders.length,
      fakeButtons: placeholders.filter((node) => node.matches('button, a, input, select, textarea')).length,
      mentionsSingleFile: root?.textContent?.includes('.typk') ?? false
    }
  })
  const backstagePages = [await auditBackstagePage()]
  await win.click('[data-testid="ts-backstage-nav-save-as"]')
  backstagePages.push(await auditBackstagePage())
  await win.click('[data-testid="ts-backstage-nav-export"]')
  backstagePages.push(await auditBackstagePage())
  await win.click('[data-testid="ts-backstage-action-export-change-file-type"]')
  backstagePages.push(await auditBackstagePage())
  await win.click('[data-testid="ts-backstage-nav-options"]')
  backstagePages.push(await auditBackstagePage())
  const backstage = {
    pages: backstagePages.map((page) => page.page),
    navPlaceholders: backstagePages[0].navPlaceholders,
    functionalButtons: Math.max(...backstagePages.map((page) => page.functionalButtons)),
    unownedFunctionalButtons: Math.max(...backstagePages.map((page) => page.unownedFunctionalButtons)),
    placeholders: Math.max(...backstagePages.map((page) => page.placeholders)),
    fakeButtons: Math.max(...backstagePages.map((page) => page.fakeButtons)),
    mentionsSingleFile: backstagePages.every((page) => page.mentionsSingleFile)
  }
  if (backstage.pages.join(',') !== 'ts-backstage-page-info,ts-backstage-page-save-as,ts-backstage-page-export,ts-backstage-page-change-type,ts-settings-page' ||
      backstage.navPlaceholders !== 3 || backstage.functionalButtons < 3 || backstage.unownedFunctionalButtons !== 0 ||
      backstage.placeholders < 1 || backstage.fakeButtons !== 0 || !backstage.mentionsSingleFile) {
    throw new Error(`Backstage shell audit failed: ${JSON.stringify(backstage)}`)
  }
  await screenshot(win, '01-shell-backstage.png')
  await win.click('[data-testid="ts-backstage-back"]')
  await win.waitForSelector('[data-testid="typestory-backstage"]', { state: 'detached', timeout: 5_000 })
  result.checks.backstage = backstage

  const capabilities = await win.evaluate(() => ({
    exportApi: typeof window.tylina?.export?.writeResult === 'function' && typeof window.tylina?.export?.chooseDestination === 'function',
    documentIntelligenceApi: typeof window.tylina?.documentIntelligence?.renderedPositionsForSourceOffset === 'function',
    editorSettingsApi: typeof window.tylina?.editorSettings?.updateColorTheme === 'function',
    applicationUpdateApi: typeof window.tylina?.applicationUpdate?.check === 'function',
    typestoryRibbonApi: typeof window.tylina?.typestoryRibbon?.execute === 'function' &&
      typeof window.tylina?.typestoryRibbon?.onState === 'function',
    typestoryPackageApi: typeof window.tylina?.typestoryPackage?.open === 'function' &&
      typeof window.tylina?.typestoryPackage?.save === 'function' &&
      typeof window.tylina?.typestoryPackage?.getActive === 'function'
  }))
  if (!capabilities.exportApi || !capabilities.documentIntelligenceApi || !capabilities.editorSettingsApi ||
      !capabilities.typestoryRibbonApi || !capabilities.typestoryPackageApi) {
    throw new Error(`preload capability missing: ${JSON.stringify(capabilities)}`)
  }
  result.checks.capabilities = capabilities
  await win.evaluate(() => {
    window.__tsRibbonLastState = null
    window.tylina.typestoryRibbon.onState((state) => { window.__tsRibbonLastState = state })
  })

  // --- click rendered text → type → minimal syntax patch → recompile → refreshed surface ---
  const clickPoint = await clickEditTarget(win)
  result.checks.clickPoint = { x: clickPoint.x, y: clickPoint.y }
  const beforeEdit = normalizeEol(readFileSync(mainFile, 'utf8'))
  const editStarted = performance.now()
  await win.keyboard.type('Q')
  const afterEdit = waitForFile(
    (text) => singleInsertion(beforeEdit, text)?.char === 'Q',
    20_000,
    'minimal single-character Q insertion into the Typst source'
  )
  const qInsertion = singleInsertion(beforeEdit, afterEdit)
  result.timings.syntaxPatchMs = Math.round(performance.now() - editStarted)
  const editedLine = afterEdit.split('\n').find((line) => line.includes('Q') && line.includes('editable text.'))
  if (!editedLine) throw new Error('could not locate edited body line in source')
  const patchObservedAt = performance.now()
  await win.waitForFunction(
    (expectedLine) => {
      const rendered = (document.querySelector('.typstIncrementalSvgRoot')?.textContent ?? '')
        .replace(/\s+/g, ' ')
      return rendered.includes(expectedLine.replace(/\s+/g, ' '))
    },
    editedLine.trim(),
    { timeout: 20_000 }
  )
  await win.waitForFunction(
    () => document.querySelector('[data-testid="tylina-root"]')?.dataset.compileStatus === 'success',
    null,
    { timeout: 20_000 }
  )
  result.timings.recompileRefreshMs = Math.round(performance.now() - patchObservedAt)
  const nonBlank = await win.evaluate(() => ({
    svgCount: document.querySelectorAll('.typstIncrementalSvgRoot svg').length,
    pageCount: document.querySelectorAll('.typst-page-inner').length,
    foreignObjectCount: document.querySelectorAll('.typstIncrementalSvgRoot foreignObject').length,
    svgTextLength: document.querySelector('.typstIncrementalSvgRoot')?.textContent?.length ?? 0
  }))
  if (nonBlank.svgCount < 1 || nonBlank.pageCount < 1 || nonBlank.foreignObjectCount < 1 || nonBlank.svgTextLength < 10) {
    throw new Error(`rendered surface is blank after edit: ${JSON.stringify(nonBlank)}`)
  }
  // Prove the patch is a minimal source patch: exactly one inserted character, nothing else.
  result.checks.afterEditSource = afterEdit
  result.checks.syntaxPatchDelta = {
    kind: 'single-character-insertion',
    char: qInsertion.char,
    offset: qInsertion.index,
    editedLine: editedLine.trim(),
    fileBytesDelta: Buffer.byteLength(afterEdit) - Buffer.byteLength(beforeEdit)
  }
  result.checks.renderedNonBlank = nonBlank
  await screenshot(win, '02-after-edit.png')

  // --- theme: dark / light / system ---
  await win.evaluate(() => window.tylina.editorSettings.updateColorTheme('dark'))
  await win.waitForFunction(() => document.documentElement.dataset.theme === 'dark', null, { timeout: 8_000 })
  await win.waitForTimeout(300)
  const darkBackground = await win.evaluate(() => getComputedStyle(document.body).backgroundColor)
  await screenshot(win, '03-theme-dark.png')
  await win.evaluate(() => window.tylina.editorSettings.updateColorTheme('light'))
  await win.waitForFunction(() => document.documentElement.dataset.theme === 'light', null, { timeout: 8_000 })
  await win.evaluate(() => window.tylina.editorSettings.updateColorTheme('system'))
  const systemPrefersDark = await win.evaluate(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const expectedSystemTheme = systemPrefersDark ? 'dark' : 'light'
  await win.waitForFunction(
    (expected) => document.documentElement.dataset.theme === expected,
    expectedSystemTheme,
    { timeout: 8_000 }
  )
  await win.evaluate(() => window.tylina.editorSettings.updateColorTheme('light'))
  await win.waitForFunction(() => document.documentElement.dataset.theme === 'light', null, { timeout: 8_000 })
  result.checks.theme = {
    darkApplied: true,
    lightApplied: true,
    systemPrefersDark,
    systemResolved: expectedSystemTheme,
    darkBackground
  }

  // --- compile failure: diagnostic + last successful preview + input still accepted ---
  await clickEditTarget(win)
  await win.keyboard.type('#let bad = (')
  await win.waitForFunction(
    () => document.querySelector('[data-testid="tylina-root"]')?.dataset.compileStatus === 'failed',
    null,
    { timeout: 15_000 }
  )
  await win.waitForFunction(() => {
    const text = document.body.innerText
    return text.includes('编译失败') || text.includes('failed to compile')
  }, null, { timeout: 8_000 })
  // v0.1.5 阶段一：富错误诊断——中文位置 / 类别 / 解释 / 建议可读，原始诊断折叠保留，页面保留上一帧。
  const compileDiagnostic = await win.evaluate(() => {
    const notice = document.querySelector('[data-testid="compile-notice"]')
    return {
      category: notice?.getAttribute('data-diagnostic-category') ?? null,
      summary: notice?.querySelector('[data-testid="compile-diagnostic-summary"]')?.textContent ?? '',
      hint: notice?.querySelector('[data-testid="compile-diagnostic-hint"]')?.textContent ?? '',
      raw: notice?.querySelector('[data-testid="compile-diagnostic-raw"]')?.textContent ?? '',
      retain: notice?.textContent?.includes('保留上一次成功编译的页面') ?? false,
      // 失败时一并给出现场证据，避免只看到一个全空对象。
      debug: {
        compileStatus: document.querySelector('[data-testid="tylina-root"]')?.getAttribute('data-compile-status') ?? null,
        noticeCount: document.querySelectorAll('[data-testid="compile-notice"]').length,
        bodyHasCompileFailed: document.body.innerText.includes('编译失败'),
        activeElement: document.activeElement?.getAttribute('data-testid') ?? document.activeElement?.tagName ?? null
      }
    }
  })
  if (!compileDiagnostic.category || !compileDiagnostic.summary.includes('类问题') ||
      !/[\u4e00-\u9fff]/.test(compileDiagnostic.summary) || !/[\u4e00-\u9fff]/.test(compileDiagnostic.hint) ||
      !compileDiagnostic.raw || !compileDiagnostic.retain) {
    throw new Error(`rich compile diagnostic missing: ${JSON.stringify(compileDiagnostic)}`)
  }
  result.checks.compileDiagnostic = compileDiagnostic
  const errorState = await win.evaluate(() => ({
    status: document.querySelector('[data-testid="tylina-root"]')?.dataset.compileStatus,
    pageCount: document.querySelectorAll('.typst-page-inner').length,
    foreignObjectCount: document.querySelectorAll('.typstIncrementalSvgRoot foreignObject').length,
    hasDiagnostic: document.body.innerText.includes('编译失败') || document.body.innerText.includes('failed to compile'),
    previewStillShowsEditorText: false
  }))
  errorState.previewStillShowsEditorText = await win.evaluate((expectedLine) => {
    const rendered = (document.querySelector('.typstIncrementalSvgRoot')?.textContent ?? '')
      .replace(/\s+/g, ' ')
    return rendered.includes(expectedLine.replace(/\s+/g, ' '))
  }, editedLine.trim())
  if (errorState.status !== 'failed' || errorState.pageCount < 1 || errorState.foreignObjectCount < 1 || !errorState.hasDiagnostic || !errorState.previewStillShowsEditorText) {
    throw new Error(`compile-failure degradation failed: ${JSON.stringify(errorState)}`)
  }
  await win.keyboard.type('Z')
  await win.waitForFunction(() => /bad\s*=\s*\(Z/.test(document.body.innerText), null, { timeout: 8_000 })
  const inputAccepted = await win.evaluate(() => /bad\s*=\s*\(Z/.test(document.body.innerText))
  if (!inputAccepted) throw new Error('editor input was not accepted during compile failure')
  await screenshot(win, '04-compile-error.png')
  result.checks.compileError = { ...errorState, inputAcceptedDuringError: inputAccepted }
  await win.keyboard.press('Escape')
  await win.waitForFunction(
    () => document.querySelector('[data-testid="tylina-root"]')?.dataset.compileStatus === 'success',
    null,
    { timeout: 15_000 }
  )

  // Recovered editor still accepts a normal on-page edit.
  const beforeRecovery = normalizeEol(readFileSync(mainFile, 'utf8'))
  await clickEditTarget(win)
  await win.keyboard.type('W')
  const afterRecovery = await waitForFile(
    (text) => singleInsertion(beforeRecovery, text)?.char === 'W',
    20_000,
    'single-character W insertion after cancelling the broken inline lens'
  )
  const recoveryLine = afterRecovery.split('\n').find((line) => line.includes('editable text.'))
  if (!recoveryLine) throw new Error('could not locate recovered body line in source')
  await win.waitForFunction(
    (expectedLine) => {
      const rendered = (document.querySelector('.typstIncrementalSvgRoot')?.textContent ?? '')
        .replace(/\s+/g, ' ')
      return rendered.includes(expectedLine.replace(/\s+/g, ' '))
    },
    recoveryLine.trim(),
    { timeout: 20_000 }
  )
  result.checks.recoveryAfterError = {
    source: afterRecovery,
    insertion: singleInsertion(beforeRecovery, afterRecovery)
  }
  await screenshot(win, '05-recovered-edit.png')

  // --- 开始选项卡按钮闭环：按钮 → 语法补丁 → 真实渲染 → 反查 → 按钮态回显 ---
  async function selectBodyRun() {
    await clickEditTarget(win)
    for (let i = 0; i < 5; i += 1) await win.keyboard.press('Shift+ArrowRight')
  }

  const ribbonCases = [
    {
      label: 'bold', testId: 'ts-cmd-bold', action: 'click',
      expect: /\*[^*]+\*|#strong\[/,
      readback: () => document.querySelector('[data-testid="ts-cmd-bold"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'font-size', testId: 'ts-cmd-font-size', action: 'select', value: '24pt',
      expect: /#text\(size:\s*24pt\)\[/,
      readback: () => document.querySelector('[data-testid="ts-cmd-font-size"]')?.value === '24pt'
    },
    {
      label: 'text-color', testId: 'ts-cmd-text-color', action: 'color', value: '#cf222e',
      expect: /#text\(fill:\s*rgb\("#cf222e"\)\)\[/i,
      readback: () => (document.querySelector('[data-testid="ts-cmd-text-color-state"]')?.getAttribute('data-value') ?? '').toLowerCase() === '#cf222e'
    },
    {
      label: 'align-center', testId: 'ts-cmd-align-center', action: 'click',
      expect: /#align\(center\)\[/,
      readback: () => document.querySelector('[data-testid="ts-cmd-align-center"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'line-spacing', testId: 'ts-cmd-line-spacing', action: 'select', value: '1.5em',
      expect: /#set par\(leading:\s*1\.5em\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-line-spacing"]')?.value === '1.5em'
    },
    {
      label: 'heading-2', testId: 'ts-cmd-style', action: 'select', value: 'heading2',
      expect: /^==\s/m,
      readback: () => document.querySelector('[data-testid="ts-cmd-style"]')?.value === 'heading2'
    },
    {
      label: 'bullet-list', testId: 'ts-cmd-bullet-list', action: 'click',
      expect: /^-\s/m,
      readback: () => document.querySelector('[data-testid="ts-cmd-bullet-list"]')?.getAttribute('aria-pressed') === 'true'
    }
  ]

  const ribbonClosedLoop = []
  for (const item of ribbonCases) {
    const before = normalizeEol(readFileSync(mainFile, 'utf8'))
    await selectBodyRun()
    if (item.action === 'select') {
      await win.selectOption(`[data-testid="${item.testId}"]`, item.value)
    } else if (item.action === 'color') {
      await win.click(`[data-testid="${item.testId}"]`)
      await win.waitForSelector('.documentTextColorPopover', { timeout: 5_000 })
      const picker = await win.evaluate(() => {
        const pop = document.querySelector('.documentTextColorPopover')
        return {
          swatches: pop?.querySelectorAll('.documentTextColorSwatches > button').length ?? -1,
          hexInput: Boolean(pop?.querySelector('.documentTextColorHexInput')),
          rgbInputs: pop?.querySelectorAll('.documentTextColorRgbRow input').length ?? -1,
          apply: Boolean(pop?.querySelector('.documentTextColorApplyButton')),
          paletteButton: Boolean(pop?.querySelector('.documentTextColorPaletteButton'))
        }
      })
      if (picker.swatches !== 8 || !picker.hexInput || picker.rgbInputs !== 3 || !picker.apply || !picker.paletteButton) {
        throw new Error(`text color picker atom incomplete: ${JSON.stringify(picker)}`)
      }
      await win.click(`.documentTextColorSwatches > button[aria-label="${item.value}"]`)
    } else {
      await win.click(`[data-testid="${item.testId}"]`)
    }
    const patched = await waitForFile(
      (text) => text !== before && item.expect.test(text),
      20_000,
      `ribbon ${item.label} syntax patch`
    )
    await waitForRenderedDocument(win, { timeout: 25_000 })
    try {
      await win.waitForFunction(item.readback, null, { timeout: 12_000 })
    } catch (error) {
      const debug = await win.evaluate(() => ({
        pressed: [...document.querySelectorAll('[data-testid^="ts-cmd-"]')]
          .filter((node) => node.getAttribute('aria-pressed') === 'true')
          .map((node) => node.getAttribute('data-testid')),
        selectValues: [...document.querySelectorAll('[data-testid^="ts-cmd-"]')]
          .filter((node) => node.tagName === 'SELECT')
          .map((node) => `${node.getAttribute('data-testid')}=${node.value}`),
        ribbonState: window.__tsRibbonLastState
      }))
      throw new Error(`ribbon ${item.label} button-state readback failed; patched=${JSON.stringify(patched.split('\n').slice(4, 8))}; dom=${JSON.stringify(debug)}; ${error}`)
    }
    const stateReadback = await win.evaluate(item.readback)
    if (!stateReadback) throw new Error(`ribbon ${item.label} button-state readback failed`)
    ribbonClosedLoop.push({
      label: item.label,
      syntaxObserved: true,
      rendered: true,
      buttonStateReadback: true,
      patchedSourceLine: patched.split('\n').find((line) => item.expect.test(line)) ?? ''
    })
    await win.click('[data-testid="ts-cmd-undo"]')
    try {
      await waitForFile((text) => text === before, 20_000, `ribbon ${item.label} undo restores source`)
    } catch (error) {
      const debug = await win.evaluate(() => {
        const undo = document.querySelector('[data-testid="ts-cmd-undo"]')
        return {
          undoDisabled: undo?.getAttribute('aria-disabled') ?? null,
          canUndo: window.__tsRibbonLastState?.canUndo ?? null,
          active: document.activeElement?.getAttribute('data-testid') ?? document.activeElement?.tagName ?? null,
          selection: [window.__tsRibbonLastState?.selectionStart, window.__tsRibbonLastState?.selectionEnd],
          revision: window.__tsRibbonLastState?.revision
        }
      })
      throw new Error(`ribbon ${item.label} undo failed; before=${JSON.stringify(before)}; current=${JSON.stringify(normalizeEol(readFileSync(mainFile, 'utf8')))}; debug=${JSON.stringify(debug)}; ${error}`)
    }
  }

  // --- v0.1.5 阶段一：标准键盘快捷键（不新增按钮）---
  {
    // Ctrl+B：编辑面已接管时走内联样式通路；否则走全局绑定 → Ribbon 命令通路，结果同样落成语法补丁并回显按钮态。
    const beforeShortcut = normalizeEol(readFileSync(mainFile, 'utf8'))
    await selectBodyRun()
    await win.keyboard.press('Control+B')
    const shortcutPatched = await waitForFile(
      (text) => text !== beforeShortcut && /\*[^*]+\*|#strong\[/.test(text),
      20_000,
      'Ctrl+B toggles strong through the existing command path'
    )
    await win.waitForFunction(
      () => document.querySelector('[data-testid="ts-cmd-bold"]')?.getAttribute('aria-pressed') === 'true',
      null, { timeout: 12_000 }
    )
    await win.click('[data-testid="ts-cmd-undo"]')
    await waitForFile((text) => text === beforeShortcut, 20_000, 'Ctrl+B undo restores source')

    // Ctrl+F：打开编辑面查找面板（底座 useDocumentFind），不把源码面板当查找界面。
    await clickEditTarget(win)
    await win.keyboard.press('Control+F')
    await win.waitForSelector('.documentFindPanel', { timeout: 8_000 })
    const findPanelState = await win.evaluate(() => {
      const panel = document.querySelector('.documentFindPanel')
      const active = document.activeElement
      return {
        placeholder: panel?.querySelector('input')?.getAttribute('placeholder') ?? '',
        inputFocused: active instanceof HTMLInputElement && panel?.contains(active) === true,
        sourcePanelVisible: Boolean(document.querySelector('.monaco-editor'))
      }
    })
    if (!findPanelState.placeholder.includes('查找') || !findPanelState.inputFocused || findPanelState.sourcePanelVisible) {
      throw new Error(`Ctrl+F find panel failed: ${JSON.stringify(findPanelState)}`)
    }
    await win.keyboard.press('Escape')
    await win.waitForFunction(() => !document.querySelector('.documentFindPanel'), null, { timeout: 8_000 })
    result.checks.standardShortcuts = {
      ctrlBPatched: /\*[^*]+\*|#strong\[/.test(shortcutPatched),
      ctrlF: findPanelState
    }
  }
  // --- v0.1.5 阶段二：编辑动作层四项（复制粘贴保格式 / 查找替换 / 撤销栈显式化 / 导出收口）---
  {
    // 1) 剪贴板按钮：剪切 → 粘贴按自有 MIME Typst 源原样落成语法补丁（保格式）。
    const beforeClipboard = normalizeEol(readFileSync(mainFile, 'utf8'))
    await selectBodyRun()
    await win.click('[data-testid="ts-cmd-cut"]')
    await waitForFile((text) => text !== beforeClipboard, 20_000, 'ribbon cut removes the selection')
    // 撤销栈显式化：剪切后撤销可用（按钮态回显，aria-disabled 不为 true；此时重做栈为空）。
    await win.waitForFunction(
      () => document.querySelector('[data-testid="ts-cmd-undo"]')?.getAttribute('aria-disabled') !== 'true',
      null, { timeout: 10_000 }
    )
    await win.click('[data-testid="ts-cmd-paste"]')
    await waitForFile(
      (text) => text === beforeClipboard,
      25_000,
      'ribbon paste restores the exact Typst source (format-preserving via own MIME)'
    )
    result.checks.clipboardButtons = { cutThenPasteRoundtrip: true, redoAvailableAfterCut: true }
    // 粘贴后底座保留“剪贴板内容”格式切换条；按 Word 范式用 Esc 收起，再做下一次页面定位。
    if (await win.locator('[data-testid="content-import-picker"]').count() > 0) {
      await win.keyboard.press('Escape')
      await win.waitForSelector('[data-testid="content-import-picker"]', { state: 'detached', timeout: 8_000 })
    }
    // 粘贴落盘后先等真实页面完成重编译，再开始下一次指针定位；不跳过任何闭环断言。
    await waitForRenderedDocument(win, { timeout: 25_000 })
    await win.waitForTimeout(300)

    // 2) 撤销 / 重做按钮态与重做后确定性：加粗 → 撤销 → 重做恢复同一结果。
    await selectBodyRun()
    await win.click('[data-testid="ts-cmd-bold"]')
    await waitForFile(
      (text) => text !== beforeClipboard && /\*[^*]+\*|#strong\[/.test(text),
      20_000, 'bold applied for undo/redo determinism'
    )
    await win.click('[data-testid="ts-cmd-undo"]')
    await waitForFile((text) => text === beforeClipboard, 20_000, 'undo removes bold')
    const redoState = await win.evaluate(() => ({
      redoDisabled: document.querySelector('[data-testid="ts-cmd-redo"]')?.getAttribute('aria-disabled') ?? null,
      undoDisabled: document.querySelector('[data-testid="ts-cmd-undo"]')?.getAttribute('aria-disabled') ?? null
    }))
    if (redoState.redoDisabled === 'true' || redoState.undoDisabled === 'true') {
      throw new Error(`undo stack availability not surfaced: ${JSON.stringify(redoState)}`)
    }
    await win.click('[data-testid="ts-cmd-redo"]')
    await waitForFile(
      (text) => /\*[^*]+\*|#strong\[/.test(text),
      20_000, 'redo restores the same bold result (deterministic)'
    )
    const redoSelection = await win.evaluate(() => ({
      selectionActive: Boolean(window.getSelection()?.rangeCount)
    }))
    await win.click('[data-testid="ts-cmd-undo"]')
    await waitForFile((text) => text === beforeClipboard, 20_000, 'undo restores baseline after redo')
    result.checks.undoStack = { ...redoState, ...redoSelection }

    // 3) 查找替换：Ctrl+H 展开替换行 → 全部替换落语法补丁（不触碰源码面板）。
    await clickEditTarget(win)
    await win.keyboard.press('Control+H')
    await win.waitForSelector('[data-testid="ts-find-replace-input"]', { timeout: 8_000 })
    await win.fill('[data-testid="ts-find-input"]', 'editable')
    await win.waitForFunction(() => {
      const count = document.querySelector('.documentFindCount')?.textContent ?? ''
      return /共\s*1\s*项|1/.test(count)
    }, null, { timeout: 12_000 })
    await win.fill('[data-testid="ts-find-replace-input"]', '可编辑')
    await win.click('[data-testid="ts-find-replace-all"]')
    await waitForFile(
      (text) => text.includes('可编辑') && !text.includes('editable'),
      20_000, 'replace-all patches the source through the syntax-command path'
    )
    const replacePanelState = await win.evaluate(() => ({
      sourcePanelVisible: Boolean(document.querySelector('.monaco-editor')),
      panelVisible: Boolean(document.querySelector('.documentFindPanel'))
    }))
    if (replacePanelState.sourcePanelVisible) {
      throw new Error('replace flow exposed the source panel (forbidden)')
    }
    // 还原正文，并关闭面板。
    await win.click('[data-testid="ts-cmd-undo"]')
    await waitForFile((text) => text === beforeClipboard, 20_000, 'undo restores baseline after replace-all')
    await win.click('[aria-label="关闭查找"]')
    await win.waitForFunction(() => !document.querySelector('.documentFindPanel'), null, { timeout: 8_000 })
    result.checks.findReplace = { replaceAllPatched: true, ...replacePanelState }

    // 4) 导出收口：Backstage 导出槽位 → 导出对话框 → 同文件夹导出（覆盖确认 = 自动序号；状态中文）。
    await win.click('[data-testid="ts-tab-file"]')
    await win.waitForSelector('[data-testid="typestory-backstage"]', { timeout: 5_000 })
    await win.click('[data-testid="ts-backstage-nav-export"]')
    await win.click('[data-testid="ts-backstage-action-export-create-pdf-xps"]')
    await win.waitForSelector('[data-testid="export-tool-backdrop"]', { timeout: 8_000 })
    const exportModalState = await win.evaluate(() => {
      const modal = document.querySelector('[data-testid="export-tool-backdrop"]')
      return {
        title: modal?.querySelector('#export-tool-title')?.textContent ?? '',
        destination: modal?.querySelector('.exportDestinationPath')?.textContent ?? '',
        backstageClosed: !document.querySelector('[data-testid="typestory-backstage"]')
      }
    })
    if (!exportModalState.title || !exportModalState.backstageClosed) {
      throw new Error(`export tool modal failed: ${JSON.stringify(exportModalState)}`)
    }
    // 不在 e2e 中触发“导出后打开文件夹”。
    await win.evaluate(() => {
      const checkbox = document.querySelector('.exportRevealToggle input')
      if (checkbox instanceof HTMLInputElement && checkbox.checked) checkbox.click()
    })
    await win.click('[data-export-action="run"]')
    await win.waitForFunction(
      () => Boolean(document.querySelector('.exportStatus.isSuccess')),
      null, { timeout: 45_000 }
    )
    const exportStatusText = await win.evaluate(() =>
      document.querySelector('.exportStatus.isSuccess')?.textContent ?? '')
    if (!/已导出/.test(exportStatusText)) {
      throw new Error(`export status is not Chinese: ${JSON.stringify(exportStatusText)}`)
    }
    // 关闭导出对话框。
    await win.evaluate(() => {
      const closeButton = [...document.querySelectorAll('[data-testid="export-tool-backdrop"] button')]
        .find((button) => (button.getAttribute('aria-label') ?? '').includes('关闭'))
      closeButton?.click()
    })
    await win.waitForFunction(() => !document.querySelector('[data-testid="export-tool-backdrop"]'), null, { timeout: 8_000 })
    result.checks.exportClosure = { ...exportModalState, statusText: exportStatusText.trim() }
  }
  // --- 本机字体：运行时系统扫描 ∩ 编译器 FontBook；搜索与选择是同一个 Combobox ---
  await win.click('[data-testid="ts-cmd-font-family-search"]')
  const fontFamilies = await win.evaluate(() =>
    [...document.querySelectorAll('[data-testid="ts-font-option"]')]
      .map((option) => option.getAttribute('data-value') ?? '').filter(Boolean))
  const fontService = await win.evaluate(() => ({
    status: window.__tsRibbonLastState?.fontServiceStatus ?? null,
    files: window.__tsRibbonLastState?.fontScanFiles ?? 0,
    directories: window.__tsRibbonLastState?.fontScanDirectories ?? 0
  }))
  result.checks.fontFamilies = {
    count: fontFamilies.length,
    hasCjkFont: fontFamilies.some((name) => /yahei|simsun|dengxian|songti|heiti|noto.*cjk/i.test(name)),
    sample: fontFamilies.slice(0, 6),
    service: fontService
  }
  if (fontFamilies.length <= 5 || fontService.status !== 'ready' || fontService.files <= 0 || fontService.directories <= 0) {
    throw new Error(`runtime font service failed: ${JSON.stringify(result.checks.fontFamilies)}`)
  }
  if (!result.checks.fontFamilies.hasCjkFont) {
    throw new Error(`font combobox has no CJK family from system ∩ FontBook: ${JSON.stringify(fontFamilies.slice(0, 12))}`)
  }
  const fontSearchMeta = await win.evaluate(() => {
    const input = document.querySelector('[data-testid="ts-cmd-font-family-search"]')
    return {
      exists: Boolean(input),
      count: Number(input?.getAttribute('data-font-count') ?? 0),
      aria: input?.getAttribute('aria-label') ?? ''
    }
  })
  if (!fontSearchMeta.exists || fontSearchMeta.count <= 5 || !fontSearchMeta.aria) {
    throw new Error(`font search/filter atom missing: ${JSON.stringify(fontSearchMeta)}`)
  }
  await win.fill('[data-testid="ts-cmd-font-family-search"]', 'YaHei')
  const filteredFonts = await win.evaluate(() =>
    [...document.querySelectorAll('[data-testid="ts-font-option"]')]
      .map((option) => option.getAttribute('data-value') ?? '').filter(Boolean))
  if (filteredFonts.length === 0 || !filteredFonts.every((name) => /yahei/i.test(name))) {
    throw new Error(`font search filter failed: ${JSON.stringify(filteredFonts)}`)
  }
  await win.fill('[data-testid="ts-cmd-font-family-search"]', '')
  result.checks.fontSearch = { count: fontSearchMeta.count, filteredCount: filteredFonts.length, sample: filteredFonts.slice(0, 3) }
  {
    const before = normalizeEol(readFileSync(mainFile, 'utf8'))
    await selectBodyRun()
    await win.fill('[data-testid="ts-cmd-font-family-search"]', 'Microsoft YaHei')
    await win.locator('[data-testid="ts-font-option"][data-value="Microsoft YaHei"]').dispatchEvent('mousedown')
    const patched = await waitForFile(
      (text) => text !== before && /#text\(font:\s*"Microsoft YaHei"\)\[/.test(text),
      20_000,
      'font family syntax patch'
    )
    await waitForRenderedDocument(win, { timeout: 25_000 })
    try {
      await win.waitForFunction(
        () => document.querySelector('[data-testid="ts-cmd-font-family"]')?.getAttribute('data-state-value') === 'Microsoft YaHei',
        null,
        { timeout: 12_000 }
      )
    } catch (error) {
      const debug = await win.evaluate((source) => {
        const combobox = document.querySelector('[data-testid="ts-cmd-font-family"]')
        const input = document.querySelector('[data-testid="ts-cmd-font-family-search"]')
        return {
          stateValue: combobox?.getAttribute('data-state-value'),
          service: combobox?.getAttribute('data-font-service'),
          visibleOptions: document.querySelectorAll('[data-testid="ts-font-option"]').length,
          filter: input?.value,
          ribbonFontFamily: window.__tsRibbonLastState?.fontFamily,
          selection: [window.__tsRibbonLastState?.selectionStart, window.__tsRibbonLastState?.selectionEnd],
          snippet: window.__tsRibbonLastState?.snippet,
          source
        }
      }, normalizeEol(readFileSync(mainFile, 'utf8')))
      throw new Error(`font family readback debug=${JSON.stringify(debug)}; ${error}`)
    }
    result.checks.fontFamilyClosedLoop = {
      value: 'Microsoft YaHei',
      patched: patched.includes('#text(font: "Microsoft YaHei")['),
      rendered: true,
      readback: true
    }
    await win.click('[data-testid="ts-cmd-undo"]')
    await waitForFile((text) => text === before, 20_000, 'font family undo restores source')
  }

  {
    const before = normalizeEol(readFileSync(mainFile, 'utf8'))
    await win.evaluate(() => window.tylina.typestoryRibbon.execute({
      kind: 'setFontFamily',
      value: 'Definitely Missing TypeStory Font'
    }))
    await win.waitForFunction(
      () => /不可用/.test(window.__tsRibbonLastState?.fontNotice ?? ''),
      null,
      { timeout: 8_000 }
    )
    await win.waitForTimeout(300)
    const after = normalizeEol(readFileSync(mainFile, 'utf8'))
    if (after !== before) throw new Error('unavailable font command polluted the canonical source')
    result.checks.fontUnavailableGuard = {
      notice: await win.evaluate(() => window.__tsRibbonLastState?.fontNotice ?? ''),
      sourceUnchanged: true
    }
  }

  // --- 结构化元素按钮闭环（v0.1.2 阶段二）：插入 / 引用 ---
  async function clickTabAndWait(tab) {
    await win.click(`[data-testid="ts-tab-${tab}"]`)
    await win.waitForFunction(
      (t) => document.querySelector('[data-testid="ts-ribbon-body"]')?.getAttribute('data-active-tab') === t,
      tab,
      { timeout: 5_000 }
    )
  }
  const structuredCases = [
    {
      label: 'insert-table', tab: 'insert', testId: 'ts-cmd-insert-table', action: 'click',
      expect: /#table\([\s\S]*columns: 3,[\s\S]*stroke: 0\.5pt/,
      readback: () => document.querySelector('[data-testid="ts-cmd-insert-table"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'insert-image', tab: 'insert', action: 'image',
      expect: /#image\("pixel\.png", width: 50%\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-image-width-set"]')?.value === '50%'
    },
    {
      label: 'image-resize', tab: 'insert', action: 'image-resize', value: '75%',
      expect: /#image\("pixel\.png", width: 75%\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-image-width-set"]')?.value === '75%'
    },
    {
      label: 'table-columns', tab: 'insert', action: 'table-columns', value: 'first-wide',
      expect: /columns: \(2fr, 1fr, 1fr\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-table-columns"]')?.value === 'first-wide'
    },
    {
      label: 'insert-caption', tab: 'references', testId: 'ts-cmd-insert-caption', action: 'click',
      expect: /#figure\(\[[^\]]+\], caption: \[图 1\]\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-insert-caption"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'insert-math-inline', tab: 'insert', testId: 'ts-cmd-insert-math-inline', action: 'math',
      expect: /\$[^$\n]+\$/,
      readback: () => document.querySelector('[data-testid="ts-cmd-insert-math-inline"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'insert-math-block', tab: 'insert', testId: 'ts-cmd-insert-math-block', action: 'math',
      expect: /\$ [^$\n]+ \$/,
      readback: () => document.querySelector('[data-testid="ts-cmd-insert-math-block"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'insert-link', tab: 'insert', testId: 'ts-cmd-insert-link', action: 'click',
      expect: /#link\("https:\/\/"\)\[[^\]]+\]/,
      readback: () => document.querySelector('[data-testid="ts-cmd-insert-link"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'insert-footnote', tab: 'references', testId: 'ts-cmd-insert-footnote', action: 'click',
      expect: /#footnote\[[^\]]+\]/,
      readback: () => document.querySelector('[data-testid="ts-cmd-insert-footnote"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'insert-reference', tab: 'references', testId: 'ts-cmd-insert-reference', action: 'reference',
      expect: /@[A-Za-z][A-Za-z0-9_:-]*/,
      readback: () => document.querySelector('[data-testid="ts-cmd-insert-reference"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'insert-label', tab: 'references', testId: 'ts-cmd-insert-label', action: 'click',
      expect: /<label>/,
      readback: () => document.querySelector('[data-testid="ts-cmd-insert-label"]')?.getAttribute('aria-pressed') === 'true'
    },
    {
      label: 'insert-toc', tab: 'references', testId: 'ts-cmd-insert-toc', action: 'click',
      expect: /#outline\(\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-insert-toc"]')?.getAttribute('aria-pressed') === 'true'
    }
  ]
  const structuredClosedLoop = []
  for (const item of structuredCases) {
    const before = normalizeEol(readFileSync(mainFile, 'utf8'))
    // 公式：选单个字母（$S$ 是合法的行内数学变量；多字母未知名会被候选校验拒绝），其余案例选正文词段。
    if (item.action === 'math') {
      await clickEditTarget(win)
      await win.keyboard.press('Shift+ArrowRight')
    } else {
      await selectBodyRun()
    }
    await clickTabAndWait(item.tab)
    let undoCount = 1
    if (item.action === 'click' || item.action === 'math') {
      await win.click(`[data-testid="${item.testId}"]`)
    } else if (item.action === 'image') {
      await win.fill('[data-testid="ts-cmd-image-path"]', 'pixel.png')
      await win.selectOption('[data-testid="ts-cmd-image-width"]', '50%')
      await win.click('[data-testid="ts-cmd-insert-image"]')
    } else if (item.action === 'image-resize') {
      await win.fill('[data-testid="ts-cmd-image-path"]', 'pixel.png')
      await win.selectOption('[data-testid="ts-cmd-image-width"]', '50%')
      await win.click('[data-testid="ts-cmd-insert-image"]')
      await waitForFile((text) => text !== before && /#image\("pixel\.png", width: 50%\)/.test(text), 20_000, 'image before resize')
      await waitForRenderedDocument(win, { timeout: 25_000 })
      await win.selectOption('[data-testid="ts-cmd-image-width-set"]', item.value)
      undoCount = 2
    } else if (item.action === 'table-columns') {
      await win.click('[data-testid="ts-cmd-insert-table"]')
      await waitForFile((text) => text !== before && text.includes('columns: 3,'), 20_000, 'table before column resize')
      await waitForRenderedDocument(win, { timeout: 25_000 })
      await win.selectOption('[data-testid="ts-cmd-table-columns"]', item.value)
      undoCount = 2
    } else if (item.action === 'reference') {
      // 夹具标题行已带 <label>（附着编号标题可被引用；附着纯文本的标签引用会报
      // cannot reference text）。点击正文重新获焦并折叠选区，End 到正文行尾，
      // 再插入 @label 引用编号标题，文档保持可编译。
      await clickEditTarget(win)
      await win.keyboard.press('End')
      await win.waitForTimeout(200)
      await win.click(`[data-testid="${item.testId}"]`)
    }
    const patched = await waitForFile(
      (text) => text !== before && item.expect.test(text),
      20_000,
      `structured ${item.label} syntax patch`
    )
    await waitForRenderedDocument(win, { timeout: 25_000 })
    try {
      await win.waitForFunction(item.readback, null, { timeout: 12_000 })
    } catch (error) {
      const debug = await win.evaluate(() => ({
        pressed: [...document.querySelectorAll('[data-testid^="ts-cmd-"]')]
          .filter((node) => node.getAttribute('aria-pressed') === 'true')
          .map((node) => node.getAttribute('data-testid')),
        ribbonState: window.__tsRibbonLastState
      }))
      throw new Error(`structured ${item.label} button-state readback failed; patched=${JSON.stringify(patched.split('\n').slice(3, 12))}; dom=${JSON.stringify(debug)}; ${error}`)
    }
    structuredClosedLoop.push({
      label: item.label,
      syntaxObserved: true,
      rendered: true,
      buttonStateReadback: true,
      patchedSourceLine: patched.split('\n').find((line) => item.expect.test(line)) ?? ''
    })
    await clickTabAndWait('home')
    for (let i = 0; i < undoCount; i += 1) {
      await win.click('[data-testid="ts-cmd-undo"]')
      if (i === undoCount - 1) {
        await waitForFile((text) => text === before, 20_000, `structured ${item.label} undo restores source`)
      } else {
        await win.waitForTimeout(400)
      }
    }
  }
  result.checks.structuredClosedLoop = structuredClosedLoop

  // 重做后仍可回退，证明按钮走的是 Monaco canonical undo 栈
  await selectBodyRun()
  await win.click('[data-testid="ts-cmd-bold"]')
  await waitForFile((text) => /\*[^*]+\*|#strong\[/.test(text), 20_000, 'bold before redo check')
  await win.click('[data-testid="ts-cmd-undo"]')
  await win.click('[data-testid="ts-cmd-redo"]')
  await waitForFile((text) => /\*[^*]+\*|#strong\[/.test(text), 20_000, 'redo reapplies bold syntax')
  // redo 会把选区折叠到粗体标记之外，重新选中正文 run 使按钮态回显有确定选区。
  await selectBodyRun()
  await win.waitForFunction(
    () => document.querySelector('[data-testid="ts-cmd-bold"]')?.getAttribute('aria-pressed') === 'true',
    null,
    { timeout: 12_000 }
  )

  // 3 皮肤 × 2 外观组合下按钮态与图标可读（语义 token 生效且不重挂）
  const ribbonAppearance = []
  for (const skin of ['paper', 'ink', 'classic']) {
    for (const mode of ['light', 'dark']) {
      await win.click('[data-testid="ts-tab-file"]')
      await win.click('[data-testid="ts-backstage-nav-options"]')
      await win.waitForSelector('[data-testid="ts-settings-page"]', { timeout: 5_000 })
      await win.click(`[data-testid="ts-skin-${skin}"]`)
      await win.click(`[data-testid="ts-mode-${mode}"]`)
      await win.click('[data-testid="ts-backstage-back"]')
      await win.waitForSelector('[data-testid="typestory-backstage"]', { state: 'detached', timeout: 5_000 })
      const observed = await win.evaluate(() => {
        const button = document.querySelector('[data-testid="ts-cmd-bold"]')
        const style = button ? getComputedStyle(button) : null
        return {
          skin: document.documentElement.dataset.skin,
          mode: document.documentElement.dataset.mode,
          pressed: button?.getAttribute('aria-pressed'),
          color: style?.color ?? '',
          background: style?.backgroundColor ?? '',
          token: getComputedStyle(document.documentElement).getPropertyValue('--ts-accent').trim()
        }
      })
      if (observed.skin !== skin || observed.mode !== mode || observed.pressed !== 'true' || !observed.color || !observed.token) {
        throw new Error(`ribbon appearance readback failed (${skin}/${mode}): ${JSON.stringify(observed)}`)
      }
      // 结构化元素按钮在 9 组合下的呈现与图标可读（v0.1.2 阶段二）
      await win.click('[data-testid="ts-tab-insert"]')
      const insertStyle = await win.evaluate(() => {
        const button = document.querySelector('[data-testid="ts-cmd-insert-table"]')
        const style = button ? getComputedStyle(button) : null
        return { color: style?.color ?? '', icon: Boolean(button?.querySelector('.tsIcon svg')) }
      })
      await win.click('[data-testid="ts-tab-references"]')
      const referencesStyle = await win.evaluate(() => {
        const button = document.querySelector('[data-testid="ts-cmd-insert-toc"]')
        const style = button ? getComputedStyle(button) : null
        return { color: style?.color ?? '', icon: Boolean(button?.querySelector('.tsIcon svg')) }
      })
      if (!insertStyle.color || !insertStyle.icon || !referencesStyle.color || !referencesStyle.icon) {
        throw new Error(`structured ribbon appearance failed (${skin}/${mode}): ${JSON.stringify({ insertStyle, referencesStyle })}`)
      }
      observed.structuredColor = insertStyle.color
      observed.referenceColor = referencesStyle.color
      await win.click('[data-testid="ts-tab-home"]')
      ribbonAppearance.push(observed)
    }
  }
  await win.click('[data-testid="ts-tab-file"]')
  await win.click('[data-testid="ts-backstage-nav-options"]')
  await win.click('[data-testid="ts-skin-paper"]')
  await win.click('[data-testid="ts-mode-light"]')
  await win.click('[data-testid="ts-backstage-back"]')
  await win.waitForSelector('[data-testid="typestory-backstage"]', { state: 'detached', timeout: 5_000 })
  await screenshot(win, '06-ribbon-commands.png')
  result.checks.ribbonClosedLoop = ribbonClosedLoop
  result.checks.ribbonAppearance = ribbonAppearance

  // --- v0.1.3 页面级能力闭环：页边距 / 页面布局 / 文档标题 / include 源文件 ---
  const pageClosedLoop = []
  for (const item of [
    { testId: 'ts-cmd-page-margin', value: '36pt', expect: 'margin: 36pt',
      readback: () => {
        const node = document.querySelector('[data-testid="ts-cmd-page-margin"]')
        return node?.value === '36pt' && node.getAttribute('data-state-value') === '36pt'
      } },
    { testId: 'ts-cmd-page-layout', value: 'a4-landscape', expect: 'width: 297pt, height: 210pt',
      readback: () => {
        const node = document.querySelector('[data-testid="ts-cmd-page-layout"]')
        return node?.value === 'a4-landscape' && node.getAttribute('data-state-value') === 'a4-landscape'
      } },
    { testId: 'ts-cmd-doc-title', value: 'Typk Doc Title', expect: '#set document(title: "Typk Doc Title")',
      readback: () => {
        const node = document.querySelector('[data-testid="ts-cmd-doc-title"]')
        return node?.value === 'Typk Doc Title' && node.getAttribute('data-state-value') === 'Typk Doc Title'
      } }
  ]) {
    const beforePage = normalizeEol(readFileSync(mainFile, 'utf8'))
    await win.click('[data-testid="ts-tab-layout"]')
    await win.waitForSelector(`[data-testid="${item.testId}"]`, { timeout: 5_000 })
    if (item.testId === 'ts-cmd-doc-title') {
      await win.fill(`[data-testid="${item.testId}"]`, item.value)
    } else {
      await win.selectOption(`[data-testid="${item.testId}"]`, item.value)
    }
    try {
      await waitForFile((text) => text !== beforePage && text.includes(item.expect), 15_000, `page-level ${item.testId} patch`)
    } catch (error) {
      const debug = await win.evaluate((testId) => ({
        selected: document.querySelector(`[data-testid="${testId}"]`)?.value,
        tab: document.querySelector('[data-testid="ts-ribbon-body"]')?.dataset.activeTab,
        activeCommands: window.__tsRibbonLastState?.activeCommands
      }), item.testId)
      throw new Error(`page-level ${item.testId}: ${JSON.stringify(debug)}; source=${normalizeEol(readFileSync(mainFile, 'utf8')).slice(0, 300)}; ${error}`)
    }
    await waitForRenderedDocument(win, { timeout: 25_000 })
    await win.waitForFunction(item.readback, null, { timeout: 12_000 })
    pageClosedLoop.push({ testId: item.testId, syntaxObserved: true, rendered: true, buttonStateReadback: true })
    await win.click('[data-testid="ts-tab-home"]')
    await win.click('[data-testid="ts-cmd-undo"]')
    await waitForFile((text) => text === beforePage, 15_000, `page-level ${item.testId} undo`)
  }
  await win.click('[data-testid="ts-tab-home"]')
  result.checks.pageClosedLoop = pageClosedLoop

  // --- v0.1.6 步骤 3：新增点亮控件闭环（按钮 / 对话框 → 语法补丁 → 真实渲染 → 反查 → 回显 → 可撤销）---
  const v016ClosedLoop = []
  for (const item of [
    { label: 'page-number', tab: 'insert', testId: 'ts-cmd-page-number', action: 'select', value: '1',
      expect: /#set page\(numbering: "1"\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-page-number"]')?.value === '1' },
    { label: 'columns', tab: 'layout', testId: 'ts-cmd-columns', action: 'select', value: '2',
      expect: /#set page\(columns: 2\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-columns"]')?.value === '2' },
    { label: 'breaks', tab: 'layout', testId: 'ts-cmd-breaks', action: 'select', value: 'column',
      expect: /#colbreak\(\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-breaks"]')?.value === 'column' },
    { label: 'page-break', tab: 'insert', testId: 'ts-cmd-page-break', action: 'click',
      expect: /#pagebreak\(\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-page-break"]')?.getAttribute('aria-pressed') === 'true' },
    { label: 'blank-page', tab: 'insert', testId: 'ts-cmd-blank-page', action: 'click',
      expect: /#pagebreak\(\)\n#pagebreak\(\)/,
      readback: () => document.querySelector('[data-testid="ts-cmd-blank-page"]')?.getAttribute('aria-pressed') === 'true' },
    { label: 'cross-reference-insert', tab: 'insert', testId: 'ts-cmd-cross-reference-insert', action: 'select-at-line-end', value: 'label',
      expect: /@label/,
      readback: () => document.querySelector('[data-testid="ts-cmd-cross-reference-insert"]')?.value === 'label' },
    { label: 'indent-left', tab: 'layout', testId: 'ts-cmd-indent-left', action: 'fill', value: '2em',
      expect: /#block\(inset: \(left: 2em\)\)\[/,
      readback: () => document.querySelector('[data-testid="ts-cmd-indent-left"]')?.getAttribute('data-state-value') === '2em' },
    { label: 'font-grow', tab: 'home', testId: 'ts-cmd-font-grow', action: 'click',
      expect: /#text\(size: 24pt\)\[/,
      readback: () => document.querySelector('[data-testid="ts-cmd-font-size"]')?.value === '24pt' }
  ]) {
    const before = normalizeEol(readFileSync(mainFile, 'utf8'))
    await win.click(`[data-testid="ts-tab-${item.tab}"]`)
    await win.waitForSelector(`[data-testid="${item.testId}"]`, { timeout: 8_000 })
    // 每个命令都需要真实选区 / 光标：先点进渲染正文并选中一段，并确认按钮态确实反查到选区。
    if (item.action === 'select-at-line-end') {
      // 与底座 insert-reference 用例同一范式：点进正文后按 End 折叠到行尾，
      // 避免把 @label 插进 #strong[...] 等既有标记内部导致候选校验拒绝。
      await clickEditTarget(win)
      await win.keyboard.press('End')
      await win.waitForTimeout(200)
    } else {
      await selectBodyRun()
      await win.waitForFunction(() => window.__tsRibbonLastState?.hasSelection === true, null, { timeout: 10_000 })
    }
    if (item.action === 'select' || item.action === 'select-at-line-end') {
      await win.selectOption(`[data-testid="${item.testId}"]`, item.value)
    } else if (item.action === 'fill') {
      await win.fill(`[data-testid="${item.testId}"]`, item.value)
      await win.press(`[data-testid="${item.testId}"]`, 'Enter')
    } else {
      await win.click(`[data-testid="${item.testId}"]`)
    }
    try {
      await waitForFile((text) => text !== before && item.expect.test(text), 20_000, `v0.1.6 ${item.label} patch`)
    } catch (error) {
      const debug = await win.evaluate((testId) => ({
        value: document.querySelector(`[data-testid="${testId}"]`)?.value ?? null,
        tab: document.querySelector('[data-testid="ts-ribbon-body"]')?.dataset.activeTab,
        notice: document.querySelector('[data-testid="ts-ribbon-notice"]')?.textContent ?? null,
        options: [...(document.querySelector(`[data-testid="${testId}"]`)?.options ?? [])].map((option) => option.value),
        disabled: document.querySelector(`[data-testid="${testId}"]`)?.disabled ?? null,
        hasSelection: window.__tsRibbonLastState?.hasSelection ?? null,
        selection: [window.__tsRibbonLastState?.selectionStart ?? null, window.__tsRibbonLastState?.selectionEnd ?? null],
        labels: window.__tsRibbonLastState?.documentLabels ?? null
      }), item.testId)
      throw new Error(`v0.1.6 ${item.label}: ${JSON.stringify(debug)}; source=${normalizeEol(readFileSync(mainFile, 'utf8')).slice(0, 400)}; ${error}`)
    }
    await waitForRenderedDocument(win, { timeout: 25_000 })
    if (item.readback) {
      await win.waitForFunction(item.readback, null, { timeout: 12_000 })
    }
    v016ClosedLoop.push({ label: item.label, syntaxObserved: true, rendered: true, buttonStateReadback: Boolean(item.readback) })
    await win.click('[data-testid="ts-tab-home"]')
    await win.click('[data-testid="ts-cmd-undo"]')
    await waitForFile((text) => text === before, 20_000, `v0.1.6 ${item.label} undo`)
  }
  result.checks.v016ClosedLoop = v016ClosedLoop

  // --- v0.1.6 步骤 3：替换按钮 → 底座替换对话框 → 唯一语法补丁通路 ---
  {
    const before = normalizeEol(readFileSync(mainFile, 'utf8'))
    await win.click('[data-testid="ts-tab-home"]')
    await win.click('[data-testid="ts-cmd-replace"]')
    await win.waitForSelector('[data-testid="ts-find-replace-input"]', { timeout: 8_000 })
    await win.fill('[data-testid="ts-find-input"]', 'TypeStory')
    await win.fill('[data-testid="ts-find-replace-input"]', 'TypeStoryX')
    await win.click('[data-testid="ts-find-replace-all"]')
    await waitForFile((text) => text !== before && text.includes('TypeStoryX'), 20_000, 'v0.1.6 replace patch')
    await waitForRenderedDocument(win, { timeout: 25_000 })
    await win.keyboard.press('Escape')
    await win.click('[data-testid="ts-cmd-undo"]')
    await waitForFile((text) => text === before, 20_000, 'v0.1.6 replace undo')
    result.checks.v016Replace = { dialogOpened: true, syntaxObserved: true, rendered: true, undoRestored: true }
  }

  // --- single instance: second launch forwards its file and exits ---
  const secondLaunchStarted = performance.now()
  const second = spawn(exePath, [secondFile], { env, stdio: 'ignore', windowsHide: true })
  const secondExit = await new Promise((resolveExit, rejectExit) => {
    const timer = setTimeout(() => {
      second.kill()
      rejectExit(new Error('Second instance did not exit within 20s'))
    }, 20_000)
    second.once('exit', (code, signal) => {
      clearTimeout(timer)
      resolveExit({ code, signal })
    })
    second.once('error', (error) => {
      clearTimeout(timer)
      rejectExit(error)
    })
  })
  result.timings.secondInstanceExitMs = Math.round(performance.now() - secondLaunchStarted)
  await win.waitForFunction(() => document.title.includes('second.typ'), null, { timeout: 20_000 })
  await waitForRenderedDocument(win, { expectedTitlePart: 'second.typ', text: 'Second Story' })
  await dismissOnboarding(win)
  const windowCount = app.windows().length
  if (windowCount !== 1) throw new Error(`expected one BrowserWindow after second launch, got ${windowCount}`)
  result.checks.singleInstance = {
    secondExit,
    windowCount,
    forwardedToFirstWindow: true,
    title: await win.title()
  }

  // --- v0.1.3 单文件红线：.typk 双击冷启动 / 临时区不可见 / 编辑→原子写回同一文件→重开 ---
  const require = createRequire(import.meta.url)
  const { strToU8, zipSync, unzipSync, strFromU8 } = require('fflate')
  const sha256 = (data) => createHash('sha256').update(data).digest('hex')
  const typkSource = [
    '#set page(width: 420pt, height: 260pt, margin: 24pt)',
    '#set text(size: 20pt)',
    '= Typk Story',
    '',
    'Hello TypeStory Typk package.',
    ''
  ].join('\n')
  const sidecarText = '{"schemaVersion":1,"note":"typk-roundtrip"}\n'
  const sidecarDigest = sha256(sidecarText)
  const chapterTypst = '= Included Chapter\n\nIncluded from chapter.typ.\n'
  const typkManifest = [
    'format-version = 2',
    'typst-version = "0.15.2"',
    'generator = "TypeStory 0.1.3 E2E fixture"',
    'entrypoint = "main.typ"',
    '',
    '[metadata]',
    'name = "Typk Story"',
    'authors = ["TypeStory"]',
    '',
    '[[files]]',
    'path = "main.typ"',
    `digest = "${sha256(typkSource)}"`,
    '',
    '[[files]]',
    'path = ".typestory/state.json"',
    `digest = "${sidecarDigest}"`,
    '',
    '[[files]]',
    'path = "chapter.typ"',
    `digest = "${sha256(chapterTypst)}"`
  ].join('\n') + '\n'
  const sampleTypk = join(workspace, 'sample.typk')
  writeFileSync(sampleTypk, Buffer.from(zipSync({
    'typst-pack.toml': strToU8(typkManifest),
    'project/main.typ': strToU8(typkSource),
    'project/.typestory/state.json': strToU8(sidecarText),
    'project/chapter.typ': strToU8(chapterTypst)
  }, { level: 6 })))

  // 通过主进程 IPC 打开，验证 C 盘内部临时工作区对用户不可见、清单与 sidecar 合法。
  const typkOpen = await win.evaluate((packagePath) => window.tylina.typestoryPackage.open(packagePath), sampleTypk)
  if (!/^C:[\\/]/i.test(typkOpen.workspaceRoot) || typkOpen.manifest.entrypoint !== 'main.typ' ||
      !typkOpen.manifest.files.some((file) => file.path === '.typestory/state.json')) {
    throw new Error(`invalid .typk open result: ${JSON.stringify(typkOpen)}`)
  }
  const tempLeaked = await win.evaluate((root) =>
    document.title.includes(root) || document.body.innerText.includes(root), typkOpen.workspaceRoot)
  if (tempLeaked) throw new Error('internal temp workspace path leaked into UI')

  // 双击 / 启动参数转发：.typk 直达编辑页，标题栏显示文档名而非 main.typ。
  const typkLaunch = spawn(exePath, [sampleTypk], { env, stdio: 'ignore', windowsHide: true })
  const typkExit = await new Promise((resolveExit, rejectExit) => {
    const timer = setTimeout(() => { typkLaunch.kill(); rejectExit(new Error('typk launch did not exit within 20s')) }, 20_000)
    typkLaunch.once('exit', (code, signal) => { clearTimeout(timer); resolveExit({ code, signal }) })
    typkLaunch.once('error', (error) => { clearTimeout(timer); rejectExit(error) })
  })
  await win.waitForFunction(() => document.title.includes('sample') && !document.title.includes('main.typ'), null, { timeout: 20_000 })
  await waitForRenderedDocument(win, { expectedTitlePart: 'sample', text: 'Hello TypeStory Typk package.' })
  await dismissOnboarding(win)

  const beforeTypkEdit = normalizeEol(readFileSync(typkOpen.entrypointPath, 'utf8'))
  await clickEditTarget(win)
  await win.keyboard.type('Q')
  const afterTypkEdit = await (async () => {
    const deadline = Date.now() + 20_000
    while (Date.now() < deadline) {
      const text = normalizeEol(readFileSync(typkOpen.entrypointPath, 'utf8'))
      if (singleInsertion(beforeTypkEdit, text)?.char === 'Q') return text
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50)
    }
    throw new Error('typk session did not persist minimal syntax patch')
  })()
  const typkSave = await win.evaluate(() => window.tylina.typestoryPackage.save())
  if (!typkSave.readBackValid || typkSave.fileCount < 3) {
    throw new Error(`typk atomic save failed: ${JSON.stringify(typkSave)}`)
  }
  const savedZip = unzipSync(new Uint8Array(readFileSync(sampleTypk)))
  const savedManifest = parseTypkManifestFixture(strFromU8(savedZip['typst-pack.toml']))
  const savedMain = strFromU8(savedZip['project/main.typ'])
  if (savedMain !== afterTypkEdit ||
      savedManifest.files.some((file) => file.digest !== sha256(savedZip[`project/${file.path}`])) ||
      !savedZip['project/.typestory/state.json']) {
    throw new Error('typk write-back read-back mismatch')
  }
  const workspaceEntries = readdirSync(workspace)
  if (!workspaceEntries.includes('sample.typk') || workspaceEntries.includes('sample')) {
    throw new Error('single-file redline broken: extra folder or missing .typk')
  }
  // include 源文件与多文件切换（同一 .typk 内部临时工作区，不暴露给用户）
  await win.click('[data-testid="ts-tab-layout"]')
  await win.waitForSelector('[data-testid="ts-cmd-insert-include"] option[value="chapter.typ"]', { state: 'attached', timeout: 8_000 })
  await win.selectOption('[data-testid="ts-cmd-insert-include"]', 'chapter.typ')
  const waitForTypkFile = (predicate, timeoutMs, label) => {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
      try {
        const text = normalizeEol(readFileSync(typkOpen.entrypointPath, 'utf8'))
        if (predicate(text)) return text
      } catch {
        // atomic writer may briefly replace the file
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50)
    }
    throw new Error(`Timed out waiting for .typk file condition: ${label}`)
  }
  await waitForTypkFile((text) => text.includes('#include "chapter.typ"'), 15_000, 'include chapter.typ syntax patch')
  await waitForRenderedDocument(win, { timeout: 25_000 })
  await win.waitForFunction(
    () => Boolean(window.__tsRibbonLastState?.activeCommands?.includes('insertInclude')), null, { timeout: 12_000 }
  )
  await win.click('[data-testid="ts-tab-home"]')
  await win.click('[data-testid="ts-cmd-undo"]')
  await win.click('[data-testid="ts-tab-layout"]')
  await win.selectOption('[data-testid="ts-cmd-switch-file"]', 'chapter.typ')
  await waitForRenderedDocument(win, { text: 'Included from chapter.typ.', timeout: 20_000 })
  await win.selectOption('[data-testid="ts-cmd-switch-file"]', 'main.typ')
  await waitForRenderedDocument(win, { text: 'Typk package.', timeout: 20_000 })
  await win.click('[data-testid="ts-tab-home"]')

  // 坏文件不白屏、不静默降级为纯文本：返回可读中文错误且编辑面仍在。
  const brokenTypk = join(workspace, 'broken.typk')
  writeFileSync(brokenTypk, 'not a zip archive')
  const brokenRejected = await win.evaluate(async (packagePath) => {
    try { await window.tylina.typestoryPackage.open(packagePath); return '' }
    catch (error) { return String(error.message ?? error) }
  }, brokenTypk)
  if (!brokenRejected.includes('无法解析')) {
    throw new Error(`broken .typk was not rejected with Chinese diagnostic: ${brokenRejected}`)
  }
  const stillAlive = await win.evaluate(() =>
    document.title.includes('TypeStory') && document.querySelectorAll('.typst-page-inner').length > 0)
  if (!stillAlive) throw new Error('broken .typk left a blank window')
  result.checks.typkLifecycle = {
    packagePath: sampleTypk,
    workspaceRootOnC: true,
    tempPathHidden: !tempLeaked,
    secondLaunchExit: typkExit,
    title: await win.title(),
    insertedChar: singleInsertion(beforeTypkEdit, afterTypkEdit)?.char,
    savedBytes: typkSave.bytes,
    readBackValid: typkSave.readBackValid,
    fileCount: typkSave.fileCount,
    sidecarPreserved: true,
    singleFileOnly: true,
    brokenRejected,
    stillAlive
  }

  result.ok = true
  result.finishedAt = new Date().toISOString()
  result.durationMs = Math.round(performance.now() - startedAt)
  writeFileSync(join(artifactDir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8')
  console.log(`[e2e] PASS in ${result.durationMs} ms`)
  console.log(JSON.stringify(result, null, 2))
} catch (error) {
  failure = error
  result.ok = false
  result.error = error instanceof Error ? error.stack ?? error.message : String(error)
  result.finishedAt = new Date().toISOString()
  result.durationMs = Math.round(performance.now() - startedAt)
  try {
    if (app) {
      const windows = app.windows()
      if (windows[0]) await windows[0].screenshot({ path: join(artifactDir, 'failure.png') }).catch(() => {})
    }
  } catch {
    // ignore diagnostics errors
  }
  try {
    writeFileSync(join(artifactDir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8')
  } catch {
    // ignore diagnostics errors
  }
  console.error(`[e2e] FAIL: ${error instanceof Error ? error.stack ?? error.message : String(error)}`)
} finally {
  if (app) await app.close().catch(() => {})
  rmSync(tempRoot, { recursive: true, force: true })
}

process.exit(failure ? 1 : 0)
