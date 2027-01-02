#!/usr/bin/env node
/**
 * TypeStory component structure stage (BSL 1.1).
 * Bundles the real ShellSkeleton React component with esbuild and renders it
 * through react-dom/server, then audits the static markup: tabs, functional
 * home groups, placeholder groups on other tabs, Backstage hint, and calls
 * verify-design-tokens + verify-ribbon-syntax.
 * This is a structure check, not a substitute for runtime E2E.
 */
import { spawnSync } from 'node:child_process'
import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const desktopDir = join(repoRoot, 'apps', 'desktop')
const outDir = join(repoRoot, 'e2e-artifacts', 'shell-ssr')
mkdirSync(outDir, { recursive: true })

const entry = join(outDir, 'entry.tsx')
const outfile = join(outDir, 'bundle.cjs')
const shellPath = join(desktopDir, 'src', 'renderer', 'src', 'shell', 'ShellSkeleton.tsx')
  .replace(/\\/g, '/')

writeFileSync(
  entry,
  `import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ShellSkeleton } from ${JSON.stringify(shellPath)}

export function renderShell() {
  return renderToStaticMarkup(
    createElement(ShellSkeleton, { version: '0.1.1' }, createElement('div', { 'data-testid': 'editor-mount' }, 'editor'))
  )
}
`,
  'utf8'
)

await build({
  absWorkingDir: desktopDir,
  entryPoints: [entry],
  nodePaths: [join(desktopDir, 'node_modules')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'cjs',
  target: 'node22',
  jsx: 'automatic',
  loader: { '.css': 'empty' },
  plugins: [{
    name: 'raw-svg',
    setup(buildContext) {
      buildContext.onResolve({ filter: /\.svg\?raw$/ }, (args) => ({
        path: resolve(desktopDir, args.resolveDir, args.path.replace(/\?raw$/, '')),
        namespace: 'raw-svg'
      }))
      buildContext.onLoad({ filter: /.*/, namespace: 'raw-svg' }, (args) => ({
        contents: readFileSync(args.path, 'utf8'),
        loader: 'text'
      }))
    }
  }],
  logLevel: 'silent'
})

const require = createRequire(import.meta.url)
const mod = require(outfile)
const html = mod.renderShell()
writeFileSync(join(outDir, 'rendered.html'), html, 'utf8')
const failures = []

function assert(condition, message) {
  if (!condition) failures.push(message)
}

const tabCount = (html.match(/role="tab"/g) ?? []).length
const placeholderGroupCount = (html.match(/data-testid="ts-ribbon-group-placeholder"/g) ?? []).length
const homeGroupCount = (html.match(/data-testid="ts-ribbon-group"/g) ?? []).length
const bodyMatch = html.match(/<div[^>]*data-testid="ts-ribbon-body"[^>]*>([\s\S]*?)<\/div>\s*<\/header>/)

assert(html.includes('data-testid="typestory-shell"'), 'shell root missing')
assert(html.includes('data-typestory-version="0.1.1"'), 'shell version attribute missing')
assert(html.includes('data-skin=') && html.includes('data-mode='), 'data-skin x data-mode attributes missing')
assert(html.includes('data-testid="ts-titlebar"'), 'Word titlebar missing')
assert(html.includes('data-testid="ts-quick-save"') && html.includes('data-testid="ts-quick-undo"') && html.includes('data-testid="ts-quick-redo"'), 'quick access controls missing')
assert(!html.includes('data-testid="ts-skin-control"') && !html.includes('data-testid="ts-mode-control"'), 'topbar still exposes appearance shortcuts')
assert(html.includes('TypeStory') && html.includes('叙页'), 'brand text missing')
assert(tabCount === 7, `expected 7 tab buttons, got ${tabCount}`)
for (const id of ['file', 'home', 'insert', 'layout', 'references', 'review', 'view']) {
  assert(html.includes(`data-testid="ts-tab-${id}"`), `tab ${id} missing`)
}
assert(homeGroupCount === 5, `expected 5 Word groups on default home tab, got ${homeGroupCount}`)
assert(placeholderGroupCount === 0, `home tab still exposes ${placeholderGroupCount} placeholder groups`)
for (const group of ['剪贴板', '字体', '段落', '样式']) {
  assert(html.includes(`>${group}<`), `group label ${group} missing`)
  assert(html.includes(`data-testid="ts-group-controls-${group}"`), `group controls ${group} missing`)
}
const expectedControls = [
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
for (const testId of expectedControls) {
  assert(html.includes(`data-testid="${testId}"`), `ribbon control ${testId} missing`)
}
assert(html.includes('data-testid="typestory-editor-host"'), 'editor host missing')
assert(html.includes('data-testid="editor-mount"'), 'children not rendered')
assert(!html.includes('外壳骨架') && !html.includes('待能力面接入'), 'v0.1.0 debug copy still visible on shell')
assert(!html.includes('tsRibbonNote'), 'skeleton debug note still present')
assert(bodyMatch, 'ribbon body could not be isolated')
if (bodyMatch) {
  const body = bodyMatch[1]
  const controls = body.match(/<(?:button|input|select|textarea)\b/g) ?? []
  // 字体 wrapper 与 combobox input 共用一个 testid 族；搜索 + 选择不再计为两个控件。
  assert(controls.length === expectedControls.length - 1,
    `expected ${expectedControls.length - 1} functional home controls, got ${controls.length}`)
}
assert(html.includes('data-testid="ts-group-v016-字体"') && html.includes('data-testid="ts-group-v016-编辑"'), 'v0.1.6 step 3 home controls missing')
assert(!html.includes('data-testid="typestory-backstage"'), 'backstage must be closed initially')
assert(!html.includes('data-testid="ts-skin-classic"'), 'appearance options must stay inside closed Backstage')
assert(!html.includes('data-testid="ts-context-tabs"'), 'contextual table tabs must be absent outside table context')
assert(html.includes('data-testid="ts-status-bar"'), 'status bar missing')
const placeholderTags = html.match(/<div[^>]*data-testid="ts-word-control-[^"]+"[^>]*>/g) ?? []
assert(placeholderTags.length > 0, 'Word placeholders missing')
assert(placeholderTags.every((tag) => tag.includes('aria-disabled="true"')), 'a Word placeholder is not aria-disabled')
assert(!/<(?:button|a|input|select|textarea)\b[^>]*data-testid="ts-word-control-/.test(html), 'placeholder rendered as an interactive element')
assert((html.match(/role="combobox"/g) ?? []).length === 1, 'font search and selection must be one combobox')
assert(!/<select[^>]*data-testid="ts-cmd-font-family"/.test(html), 'font family still has a separate select')
assert(!/workspace-sidebar|WorkspaceSidebar|未分组|未命名草稿/i.test(html), 'workspace sidebar leaked into shell markup')
assert(html.includes('data-testid="ts-cmd-text-color"') && html.includes('data-selection-action="setTextColor"'), 'ribbon text color does not reuse the base TextColorControl atom')
assert(!/data-testid="ts-cmd-text-color"[^>]*>[\s\S]{0,400}<option/.test(html), 'ribbon text color still renders a second select-based picker')

for (const script of ['verify-design-tokens.mjs', 'verify-ribbon-syntax.mjs', 'verify-feature-atoms.mjs', 'verify-word-panel-spec.mjs']) {
  const check = spawnSync(process.execPath, [join(here, script)], { stdio: 'inherit' })
  if (check.status !== 0) failures.push(`${script} failed`)
}

const summary = {
  ok: failures.length === 0,
  tabs: tabCount,
  functionalGroupsOnHome: homeGroupCount,
  ribbonBodyControls: bodyMatch ? (bodyMatch[1].match(/<(?:button|input|select|textarea)\b/g) ?? []).length : -1,
  htmlBytes: Buffer.byteLength(html),
  failures
}
writeFileSync(join(outDir, 'result.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8')
console.log(`[shell-ssr] ${summary.ok ? 'PASS' : 'FAIL'} tabs=${summary.tabs} groups=${summary.functionalGroupsOnHome} controls=${summary.ribbonBodyControls}`)
if (failures.length) {
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
