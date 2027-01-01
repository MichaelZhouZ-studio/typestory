#!/usr/bin/env node
/**
 * TypeStory component structure stage (BSL 1.1).
 * Bundles the real ShellSkeleton React component with esbuild and renders it
 * through react-dom/server, then audits the static markup: tabs, placeholder
 * groups, zero interactive controls inside the Ribbon body, Backstage hint.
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
const groupCount = (html.match(/data-testid="ts-ribbon-group-placeholder"/g) ?? []).length
const bodyMatch = html.match(/<div[^>]*data-testid="ts-ribbon-body"[^>]*>([\s\S]*?)<\/div>\s*<\/header>/)

assert(html.includes('data-testid="typestory-shell"'), 'shell root missing')
assert(html.includes('data-typestory-version="0.1.1"'), 'shell version attribute missing')
assert(html.includes('data-skin=') && html.includes('data-mode='), 'data-skin x data-mode attributes missing')
assert(html.includes('data-testid="ts-skin-control"') && html.includes('data-testid="ts-mode-control"'), 'appearance controls missing')
assert(html.includes('TypeStory') && html.includes('叙页'), 'brand text missing')
assert(tabCount === 7, `expected 7 tab buttons, got ${tabCount}`)
for (const id of ['file', 'home', 'insert', 'layout', 'references', 'review', 'view']) {
  assert(html.includes(`data-testid="ts-tab-${id}"`), `tab ${id} missing`)
}
assert(groupCount === 4, `expected 4 placeholder groups on default home tab, got ${groupCount}`)
for (const group of ['剪贴板', '字体', '段落', '样式']) {
  assert(html.includes(`>${group}<`), `group label ${group} missing`)
}
assert(html.includes('data-testid="typestory-editor-host"'), 'editor host missing')
assert(html.includes('data-testid="editor-mount"'), 'children not rendered')
assert(!html.includes('外壳骨架') && !html.includes('待能力面接入'), 'v0.1.0 debug copy still visible on shell')
assert(!html.includes('tsRibbonNote'), 'skeleton debug note still present')
assert(bodyMatch, 'ribbon body could not be isolated')
if (bodyMatch) {
  const body = bodyMatch[1]
  const controls = body.match(/<(?:button|input|select|textarea)\b/g) ?? []
  assert(controls.length === 0, `phase-1 ribbon body contains ${controls.length} interactive controls`)
}
assert(!html.includes('data-testid="typestory-backstage"'), 'backstage must be closed initially')

const tokenCheck = spawnSync(process.execPath, [join(here, 'verify-design-tokens.mjs')], { stdio: 'inherit' })
if (tokenCheck.status !== 0) failures.push('design token contract failed')

const summary = {
  ok: failures.length === 0,
  tabs: tabCount,
  placeholderGroupsOnHome: groupCount,
  ribbonBodyControls: bodyMatch ? (bodyMatch[1].match(/<(?:button|input|select|textarea)\b/g) ?? []).length : -1,
  htmlBytes: Buffer.byteLength(html),
  failures
}
writeFileSync(join(outDir, 'result.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8')
console.log(`[shell-ssr] ${summary.ok ? 'PASS' : 'FAIL'} tabs=${summary.tabs} groups=${summary.placeholderGroupsOnHome} controls=${summary.ribbonBodyControls}`)
if (failures.length) {
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
